"use client";

export type ThemeChoice = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "kpi-color-scheme";

let popoverLoaded = false;
let focusGroupLoaded = false;
let supportsDisplayTransition: boolean | undefined;

export function ensurePopoverPolyfill() {
  if (popoverLoaded || typeof HTMLElement === "undefined") return;
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    popoverLoaded = true;
    void import("@oddbird/popover-polyfill").catch(() => {
      popoverLoaded = false;
    });
  }
}

export function ensureFocusGroupPolyfill() {
  if (focusGroupLoaded || typeof HTMLElement === "undefined") return;
  if (!Object.hasOwn(HTMLElement.prototype, "focusGroup")) {
    focusGroupLoaded = true;
    void import("@microsoft/focusgroup-polyfill")
      .then((mod) => {
        mod.polyfillBodyAndObserve();
      })
      .catch(() => {
        focusGroupLoaded = false;
      });
  }
}

export function readStoredTheme(): ThemeChoice {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {}
  return "system";
}

export function applyThemeChoice(choice: ThemeChoice) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  );
  if (choice === "system") {
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {}
    if (meta) meta.content = "light dark";
  } else {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, choice);
    } catch {}
    if (meta) meta.content = choice;
  }
}

export function attachClosedByFallback(
  dialog: HTMLDialogElement,
  onDismiss: () => void,
) {
  if ("closedBy" in HTMLDialogElement.prototype) return () => {};
  const isOutside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  let pressedOutside = false;
  const onDown = (e: PointerEvent) => {
    pressedOutside = isOutside(e);
  };
  const onUp = (e: PointerEvent) => {
    if (pressedOutside && isOutside(e)) onDismiss();
    pressedOutside = false;
  };
  dialog.addEventListener("pointerdown", onDown);
  dialog.addEventListener("pointerup", onUp);
  return () => {
    dialog.removeEventListener("pointerdown", onDown);
    dialog.removeEventListener("pointerup", onUp);
  };
}

function canTransitionDisplay(): boolean {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

export function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

export async function closeDialogWithMotion(dialog: HTMLDialogElement) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  if (dialog.open) dialog.close();
}

export function runViewTransition(update: () => void, focusEl?: HTMLElement | null) {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (
    typeof document === "undefined" ||
    !("startViewTransition" in document) ||
    reduced
  ) {
    update();
    focusEl?.focus();
    return;
  }
  const t = (
    document as Document & {
      startViewTransition: (cb: () => void) => { finished: Promise<void> };
    }
  ).startViewTransition(update);
  t.finished.finally(() => {
    focusEl?.focus();
  });
}

let liveAnnouncer: HTMLDivElement | null = null;
function getAnnouncer() {
  if (typeof document === "undefined") return null;
  if (liveAnnouncer && document.body.contains(liveAnnouncer)) return liveAnnouncer;
  liveAnnouncer = document.createElement("div");
  liveAnnouncer.setAttribute("aria-live", "polite");
  liveAnnouncer.className = "visually-hidden";
  document.body.append(liveAnnouncer);
  return liveAnnouncer;
}

export function attachFormValidationSync(root: HTMLElement | null) {
  if (!root || typeof window === "undefined") return () => {};
  const nativeUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyMap = new WeakMap<
    HTMLElement,
    { interacted: boolean; blurred: boolean }
  >();
  const flagged = new WeakSet<HTMLElement>();
  const announced = new WeakSet<HTMLElement>();
  let announceTimer: number | undefined;
  let announcedField: HTMLElement | null = null;

  const linkError = (el: HTMLElement, shown: boolean) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const error = document.getElementById(errorId);
    const announcer = getAnnouncer();
    if (!error || !announcer) return;
    const labelText = el.labels?.[0]?.textContent?.trim();
    const prefix = labelText ? `${labelText}: ` : "";
    window.clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = window.setTimeout(() => {
      announcer.textContent = prefix + (error.textContent || "").trim();
    }, 500);
  };

  const syncAria = (target: EventTarget | null, announce = false) => {
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
      )
    ) {
      return;
    }
    const invalid = nativeUserInvalid
      ? target.matches(":user-invalid")
      : target.classList.contains("user-invalid-fallback");
    if (invalid) {
      if (announce && !announced.has(target)) {
        announceError(target);
        announced.add(target);
      }
      target.setAttribute("aria-invalid", "true");
      linkError(target, true);
      flagged.add(target);
    } else if (
      flagged.has(target) ||
      target.getAttribute("aria-invalid") !== "true"
    ) {
      target.setAttribute("aria-invalid", "false");
      linkError(target, false);
      flagged.delete(target);
      announced.delete(target);
      if (announcedField === target) {
        window.clearTimeout(announceTimer);
        const announcer = getAnnouncer();
        if (announcer) announcer.textContent = "";
      }
    }
  };

  const controls = root.querySelectorAll<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >("input, select, textarea");
  controls.forEach((el) => syncAria(el));

  const onBlur = (e: Event) => {
    const t = e.target;
    if (
      !nativeUserInvalid &&
      (t instanceof HTMLInputElement ||
        t instanceof HTMLSelectElement ||
        t instanceof HTMLTextAreaElement)
    ) {
      const st = dirtyMap.get(t) || { interacted: false, blurred: false };
      st.blurred = true;
      dirtyMap.set(t, st);
      if (st.interacted) {
        const valid = t.validity.valid;
        t.classList.toggle("user-invalid-fallback", !valid);
        t.classList.toggle("user-valid-fallback", valid);
      }
    }
    syncAria(t, true);
  };

  const onInput = (e: Event) => {
    const t = e.target;
    if (
      !nativeUserInvalid &&
      (t instanceof HTMLInputElement ||
        t instanceof HTMLSelectElement ||
        t instanceof HTMLTextAreaElement)
    ) {
      const st = dirtyMap.get(t) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyMap.set(t, st);
      if (st.blurred) {
        const valid = t.validity.valid;
        t.classList.toggle("user-invalid-fallback", !valid);
        t.classList.toggle("user-valid-fallback", valid);
      }
    }
    if (t instanceof HTMLElement && t.hasAttribute("aria-invalid")) {
      syncAria(t, false);
    }
  };

  const onChange = (e: Event) => {
    onInput(e);
    syncAria(e.target, true);
  };

  const onInvalid = (e: Event) => {
    const t = e.target;
    if (
      t instanceof HTMLInputElement ||
      t instanceof HTMLSelectElement ||
      t instanceof HTMLTextAreaElement
    ) {
      if (!nativeUserInvalid) {
        dirtyMap.set(t, { interacted: true, blurred: true });
        t.classList.add("user-invalid-fallback");
        t.classList.remove("user-valid-fallback");
      }
      announced.add(t);
      syncAria(t, false);
    }
  };

  root.addEventListener("blur", onBlur, true);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange, true);
  root.addEventListener("invalid", onInvalid, true);

  return () => {
    window.clearTimeout(announceTimer);
    root.removeEventListener("blur", onBlur, true);
    root.removeEventListener("input", onInput);
    root.removeEventListener("change", onChange, true);
    root.removeEventListener("invalid", onInvalid, true);
  };
}

