export const MAIN_CONTENT_ID = "main-content";

export interface FocusableElementLike {
  hasAttribute(name: string): boolean;
  setAttribute(name: string, value: string): void;
  focus?: () => void;
}

export interface MainDocumentLike {
  getElementById(id: string): FocusableElementLike | null;
  querySelector(selector: string): FocusableElementLike | null;
}

export function focusMainContent(doc?: MainDocumentLike | null): boolean {
  const targetDocument: MainDocumentLike | null =
    doc !== undefined
      ? doc
      : typeof document !== "undefined"
        ? document
        : null;

  if (!targetDocument) {
    return false;
  }

  const target =
    targetDocument.getElementById(MAIN_CONTENT_ID) ??
    targetDocument.querySelector("main");

  if (!target || typeof target.focus !== "function") {
    return false;
  }

  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }

  target.focus();
  return true;
}
