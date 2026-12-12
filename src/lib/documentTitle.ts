import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";

export function normalizeRoutePathname(
  pathname: string | null | undefined,
): string {
  if (!pathname) {
    return "/";
  }

  const withoutHash = pathname.split("#")[0] ?? "";
  const withoutQuery = withoutHash.split("?")[0] ?? "";
  const trimmed = withoutQuery.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }

  let clean = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;

  if (clean === "/index.html") {
    return "/";
  }

  if (clean.endsWith("/index.html")) {
    clean = clean.slice(0, -"/index.html".length) || "/";
  } else if (clean.endsWith(".html")) {
    clean = clean.slice(0, -".html".length) || "/";
  }

  if (clean.length > 1 && clean.endsWith("/")) {
    clean = clean.replace(/\/+$/, "") || "/";
  }

  return clean;
}

export function getDocumentTitle(
  pathname: string | null | undefined,
  locale: Locale,
): string {
  const dictionary = dictionaries[locale];
  const normalized = normalizeRoutePathname(pathname);

  switch (normalized) {
    case "/":
      return `${dictionary.app.name} — ${dictionary.app.tagline}`;
    case "/voz":
      return `${dictionary.voice.pageTitle} — ${dictionary.app.name}`;
    case "/pasaporte":
      return `${dictionary.passport.pageTitle} — ${dictionary.app.name}`;
    case "/p":
      return `${dictionary.passport.sharedPageTitle} — ${dictionary.app.name}`;
    case "/ajustes":
      return `${dictionary.settings.pageTitle} — ${dictionary.app.name}`;
    default:
      return `${dictionary.notFound.pageTitle} — ${dictionary.app.name}`;
  }
}
