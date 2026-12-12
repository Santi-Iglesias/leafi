export type OfflineStatus =
  | "checking"
  | "active"
  | "preparing"
  | "inactive"
  | "unsupported";

export type InstallState = "installed" | "prompt" | "ios" | "unavailable";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export interface PwaSnapshot {
  offlineStatus: OfflineStatus;
  installState: InstallState;
  isPrompting: boolean;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

interface StandaloneWindowLike {
  matchMedia?: (query: string) => { matches: boolean };
  navigator?: NavigatorWithStandalone | { standalone?: boolean };
}

export function shouldRegisterServiceWorker(
  nodeEnv: string | undefined,
): boolean {
  return nodeEnv === "production";
}

export function isIosDevice(
  userAgent: string,
  platform = "",
  maxTouchPoints = 0,
): boolean {
  if (/iPhone|iPad|iPod/i.test(userAgent)) {
    return true;
  }
  return platform === "MacIntel" && maxTouchPoints > 1;
}

export function isStandaloneDisplayMode(
  win: StandaloneWindowLike | null | undefined,
): boolean {
  if (!win) {
    return false;
  }

  if (win.navigator?.standalone === true) {
    return true;
  }

  try {
    return win.matchMedia?.("(display-mode: standalone)").matches === true;
  } catch {
    return false;
  }
}

export function deriveInstallState(input: {
  isInstalled: boolean;
  hasInstallPrompt: boolean;
  isIos: boolean;
}): InstallState {
  if (input.isInstalled) {
    return "installed";
  }
  if (input.hasInstallPrompt) {
    return "prompt";
  }
  if (input.isIos) {
    return "ios";
  }
  return "unavailable";
}

let initialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isInstalled = false;
let isIos = false;
let isPrompting = false;
let offlineStatus: OfflineStatus = "checking";

let currentSnapshot: PwaSnapshot = {
  offlineStatus: "checking",
  installState: "unavailable",
  isPrompting: false,
};

const listeners = new Set<() => void>();

function updateSnapshot(): void {
  const nextInstallState = deriveInstallState({
    isInstalled,
    hasInstallPrompt: deferredPrompt !== null,
    isIos,
  });

  if (
    currentSnapshot.offlineStatus === offlineStatus &&
    currentSnapshot.installState === nextInstallState &&
    currentSnapshot.isPrompting === isPrompting
  ) {
    return;
  }

  currentSnapshot = {
    offlineStatus,
    installState: nextInstallState,
    isPrompting,
  };

  for (const listener of listeners) {
    listener();
  }
}

function setOfflineStatus(next: OfflineStatus): void {
  if (offlineStatus === next) {
    return;
  }
  offlineStatus = next;
  updateSnapshot();
}

function getServiceWorkerContainer(): ServiceWorkerContainer | null {
  if (typeof navigator === "undefined") {
    return null;
  }

  try {
    if (!("serviceWorker" in navigator) || !navigator.serviceWorker) {
      return null;
    }
    return navigator.serviceWorker;
  } catch {
    return null;
  }
}

function watchInstallingWorker(
  worker: ServiceWorker,
  sw: ServiceWorkerContainer,
): void {
  const syncWorkerState = () => {
    if (worker.state === "activated" || sw.controller) {
      setOfflineStatus("active");
    } else if (worker.state === "redundant" && !sw.controller) {
      setOfflineStatus("unsupported");
    }
  };

  worker.addEventListener("statechange", syncWorkerState);
  syncWorkerState();
}

export function initializePwa(): void {
  if (typeof window === "undefined" || initialized) {
    return;
  }
  initialized = true;

  const nav = window.navigator as NavigatorWithStandalone;
  isIos = isIosDevice(
    nav.userAgent ?? "",
    nav.platform ?? "",
    nav.maxTouchPoints ?? 0,
  );
  isInstalled = isStandaloneDisplayMode(window);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    updateSnapshot();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    isInstalled = true;
    isPrompting = false;
    updateSnapshot();
  });

  try {
    const standaloneMedia = window.matchMedia("(display-mode: standalone)");
    if (typeof standaloneMedia.addEventListener === "function") {
      standaloneMedia.addEventListener("change", (event) => {
        if (event.matches) {
          isInstalled = true;
          deferredPrompt = null;
          updateSnapshot();
        }
      });
    }
  } catch {
    // Ignore restricted matchMedia environments.
  }

  const sw = getServiceWorkerContainer();
  if (!sw) {
    setOfflineStatus("unsupported");
    return;
  }

  try {
    sw.addEventListener("controllerchange", () => {
      if (sw.controller) {
        setOfflineStatus("active");
      }
    });

    sw.ready
      .then(() => {
        setOfflineStatus("active");
      })
      .catch(() => {
        // Handled by registration/getRegistration checks below.
      });

    if (sw.controller) {
      setOfflineStatus("active");
    }

    if (shouldRegisterServiceWorker(process.env.NODE_ENV)) {
      if (!sw.controller) {
        setOfflineStatus("preparing");
      }

      // updateViaCache: "none" checks for new builds without forcing skipWaiting or reloads.
      sw.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          if (registration.active || sw.controller) {
            setOfflineStatus("active");
            return;
          }
          const pendingWorker = registration.installing ?? registration.waiting;
          if (pendingWorker) {
            watchInstallingWorker(pendingWorker, sw);
          }
        })
        .catch(() => {
          if (!sw.controller) {
            setOfflineStatus("unsupported");
          }
        });
    } else if (!sw.controller) {
      sw.getRegistration()
        .then((registration) => {
          if (registration?.active) {
            setOfflineStatus("active");
          } else {
            setOfflineStatus("inactive");
          }
        })
        .catch(() => {
          setOfflineStatus("unsupported");
        });
    }
  } catch {
    setOfflineStatus("unsupported");
  }

  updateSnapshot();
}

export function getPwaSnapshot(): PwaSnapshot {
  return currentSnapshot;
}

export function subscribePwaState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function triggerInstallPrompt(): Promise<void> {
  const promptEvent = deferredPrompt;
  if (!promptEvent || isPrompting) {
    return;
  }

  isPrompting = true;
  updateSnapshot();

  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    deferredPrompt = null;
    if (choice.outcome === "accepted") {
      isInstalled = true;
    }
  } catch {
    deferredPrompt = null;
  } finally {
    isPrompting = false;
    updateSnapshot();
  }
}
