// =============================================================================
// SYNWAVE - src/icons/buttonIcons.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Signs for buttons and state chips, in one place. An element gets its sign from data-icon, or from the data-action table
// below. Its words stay in the page (its accessible name) and become its tooltip: on hover, on keyboard focus and on a long
// press. Nothing else about the element changes, so what a button does and whether it asks first stay where they were.

/** data-action to sign. A trailing "+" keeps the words next to the sign: orders that change what goes on air, stop it,
 *  restart or replace something are never a sign alone. An action that is not here keeps its words only. */
export const ICON_BY_ACTION: Readonly<Record<string, string>> = {
  "confirm": "check", "analyzer-confirm": "check", "ceiling-confirm": "check", "clear-confirm": "check",
  "grid-confirm": "check", "history-reset-confirm": "check", "holdover-confirm": "check", "module-confirm": "check",
  "multiplex-confirm": "check", "mux-confirm": "check", "network-confirm": "check", "node-confirm": "check",
  "sources-confirm": "check", "sync-renew-confirm": "check", "export-confirm": "check", "new-confirm": "check",
  "roles-confirm": "check",
  "mute-confirm": "check+", "restart-confirm": "check+", "server-restart-confirm": "check+",
  "update-install-confirm": "check+", "update-restore-confirm": "check+", "backup-restore-confirm": "check+",
  "user-delete-confirm": "check+", "system-apply-confirm": "check+", "save-confirm": "check+",
  "update-again": "check+", "arm-confirm": "check+", "activate-confirm": "check+",
  "cancel": "x", "arm-cancel": "x", "ceiling-cancel": "x", "clear-cancel": "x", "ensemble-cancel": "x",
  "ews-cancel": "x", "grid-cancel": "x", "holdover-cancel": "x", "module-cancel": "x", "multiplex-cancel": "x",
  "mute-cancel": "x", "mux-cancel": "x", "network-cancel": "x", "node-cancel": "x", "sources-cancel": "x",
  "switch-cancel": "x", "update-cancel": "x", "campaign-cancel": "x",
  "audit-refresh": "refresh", "links-refresh": "refresh", "preflight": "refresh", "recorder-refresh": "refresh",
  "server-refresh": "refresh", "retry": "refresh", "mux-reload": "refresh", "holdover-renew": "refresh",
  "sync-renew": "refresh", "update-check": "refresh", "system-check": "refresh",
  "save": "save", "campaign-save": "save", "save-grid": "save", "save-limit": "save", "save-power": "save",
  "save-preset": "save", "save-sources": "save", "save-conf": "save", "roles-save": "save", "setup-save": "save",
  "ensemble-save": "save",
  "delete": "trash", "campaign-delete": "trash", "run-delete": "trash", "remove": "trash", "remove-address": "trash",
  "remove-component": "trash", "remove-destination": "trash", "remove-entry": "trash", "remove-holiday": "trash",
  "remove-service": "trash", "remove-source": "trash", "remove-sub": "trash", "station-logo-remove": "trash",
  "station-remove": "trash", "node-remove": "trash", "setup-delete": "trash",
  "user-delete": "trash+",
  "add-address": "plus", "add-component": "plus", "add-date": "plus", "add-destination": "plus", "add-event": "plus",
  "add-frame": "plus", "add-grid-event": "plus", "add-holiday": "plus", "add-message": "plus", "add-service": "plus",
  "add-slot": "plus", "add-source": "plus", "add-station": "plus", "add-sub": "plus", "add-timed": "plus",
  "add-weekly": "plus", "node-enrol": "plus",
  "ensemble-edit": "edit", "station-edit": "edit", "ceiling-change": "edit",
  "download-network": "download", "export-csv": "download", "export-history": "download", "export-png": "download",
  "server-log-download": "download", "save-json": "download",
  "discard": "undo", "discard-grid": "undo", "revert-multiplex": "undo", "undo": "undo", "roles-discard": "undo",
  "station-network-reset": "undo", "history-reset": "undo", "reset-traces": "undo", "back-to-file": "undo",
  "new": "new", "multiplex-new": "new", "setup-new": "new",
  "zoom-in": "zoom-in",
  "zoom-out": "zoom-out",
  "zoom-full": "zoom-full",
  "marker-peak": "marker",
  "marker-clear": "marker-off",
  "setup-duplicate": "copy",
  "setup-load": "open", "setups-open": "open",
  "audit-verify": "shield", "backup-verify": "shield",
  "acknowledge": "bell-check", "panel-acknowledge": "bell-check",
  "backup-create": "save+",
  "backup-restore": "undo+", "update-restore": "undo+", "rollback": "undo+", "factory": "undo+",
  "screen-help": "help",
  "server-log": "list",
  "server-diagnostics": "pulse",
  "station-up": "up",
  "station-down": "down",
  "close-entry": "close",
  "more": "more",
  "mute": "mute+",
  "ews-end": "stop+",
  "ews-launch": "warning+", "clear-fault": "warning+",
  "restart": "restart+", "server-restart": "restart+",
  "update-install": "download+",
  "preview-start": "play+",
  "preview-stop": "stop",
  "announce": "send+",
};

const LONG_PRESS_MS = 500;
const SHOWN_MS = 2500;
const SELECTOR = "button, [data-icon]";

export function signFor(element: Element): { icon: string; words: boolean } | null {
  const given = element.getAttribute("data-icon");
  const action = element.getAttribute("data-action");
  const spec = given ?? (action === null ? undefined : ICON_BY_ACTION[action]);
  if (!spec) return null;
  return spec.endsWith("+") ? { icon: spec.slice(0, -1), words: true } : { icon: spec, words: false };
}

export function decorate(element: Element): void {
  const sign = signFor(element);
  const name = (element.textContent ?? "").replace(/\s+/g, " ").trim();
  if (sign === null || name === "") {
    if (element.hasAttribute("data-ico")) {
      element.removeAttribute("data-ico");
      element.removeAttribute("data-ico-text");
    }
    return;
  }
  if (element.getAttribute("data-ico") !== sign.icon) element.setAttribute("data-ico", sign.icon);
  element.toggleAttribute("data-ico-text", sign.words);
  // A title written by the view stays; ours follows the words when the language or the state changes them.
  const title = element.getAttribute("title");
  if (title === null || title === element.getAttribute("data-ico-title")) {
    if (title !== name) element.setAttribute("title", name);
    element.setAttribute("data-ico-title", name);
  }
}

function sweep(root: Element): void {
  if (root.matches(SELECTOR)) decorate(root);
  root.querySelectorAll(SELECTOR).forEach(decorate);
}

/** Keeps every button under root signed, and shows the words of a sign on a long press or keyboard focus. */
export function installButtonIcons(root: HTMLElement): () => void {
  const page = root.ownerDocument;
  sweep(root);
  const observer = new MutationObserver((changes) => {
    for (const change of changes) {
      const node = change.target instanceof Element ? change.target : change.target.parentElement;
      const owner = node?.closest(SELECTOR);
      if (owner) decorate(owner);
      change.addedNodes.forEach((added) => { if (added instanceof Element) sweep(added); });
    }
  });
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-action", "data-icon"] });

  let bubble: HTMLElement | null = null;
  let press: ReturnType<typeof setTimeout> | undefined;
  let fade: ReturnType<typeof setTimeout> | undefined;
  let swallow: Element | null = null;
  const signed = (event: Event): HTMLElement | null =>
    event.target instanceof Element ? event.target.closest<HTMLElement>("[data-ico]:not([data-ico-text])") : null;
  const hide = () => {
    clearTimeout(fade);
    bubble?.remove();
    bubble = null;
  };
  const show = (element: HTMLElement) => {
    hide();
    const box = element.getBoundingClientRect();
    bubble = page.createElement("div");
    bubble.className = "icon-tip";
    bubble.setAttribute("aria-hidden", "true");
    bubble.textContent = element.getAttribute("title");
    bubble.style.left = `${box.left + box.width / 2}px`;
    bubble.style.top = `${Math.max(box.top - 6, 40)}px`;
    page.body.appendChild(bubble);
    fade = setTimeout(hide, SHOWN_MS);
  };
  const down = (event: PointerEvent) => {
    swallow = null;
    const element = signed(event);
    if (element === null || event.pointerType === "mouse") return;
    press = setTimeout(() => { swallow = element; show(element); }, LONG_PRESS_MS);
  };
  const up = () => clearTimeout(press);
  // The long press was a question, not an order: its click goes nowhere.
  const click = (event: Event) => {
    if (swallow !== null && signed(event) === swallow) {
      event.preventDefault();
      event.stopPropagation();
    }
    swallow = null;
  };
  const focus = (event: FocusEvent) => {
    const element = signed(event);
    if (element !== null && element.matches(":focus-visible")) show(element);
  };
  const listeners: [string, (event: never) => void][] = [
    ["pointerdown", down], ["pointerup", up], ["pointercancel", up], ["click", click], ["focusin", focus], ["focusout", hide],
  ];
  for (const [type, listener] of listeners) page.addEventListener(type, listener as EventListener, true);
  return () => {
    observer.disconnect();
    clearTimeout(press);
    hide();
    for (const [type, listener] of listeners) page.removeEventListener(type, listener as EventListener, true);
  };
}
