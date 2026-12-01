import { animate } from "motion/react";

export interface ScrollToSectionOptions {
  fallbackToBottom?: boolean;
  focusTarget?: boolean;
  updateHash?: boolean;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
const BASE_DURATION_S = 0.35;
const MIN_DURATION_S = 0.45;
const MAX_DURATION_S = 0.85;
const SCROLL_SPEED_PX_PER_S = 3600;
const DEFAULT_OFFSET_TOP_PX = 32;

const SCROLL_CANCEL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

let activeAnimation: ReturnType<typeof animate> | null = null;
let activeScrollId = 0;
let removeInterruptListeners: (() => void) | null = null;

function readRootScrollPaddingTop(): number {
  const raw = window.getComputedStyle(document.documentElement).scrollPaddingTop;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_OFFSET_TOP_PX;
}

function focusElementSafely(element: Element | null): void {
  if (!(element instanceof HTMLElement)) return;
  if (element.getAttribute("aria-hidden") === "true") return;
  if (!element.hasAttribute("tabindex")) {
    element.tabIndex = -1;
  }
  element.focus({ preventScroll: true });
}

function cleanupActiveScroll(): void {
  removeInterruptListeners?.();
  removeInterruptListeners = null;
  if (activeAnimation) {
    activeAnimation.stop();
    activeAnimation = null;
  }
}

export function cancelActiveScroll(): void {
  activeScrollId += 1;
  cleanupActiveScroll();
}

export function scrollToSection(selector: string, options: ScrollToSectionOptions = {}): void {
  if (typeof window === "undefined") return;

  const { fallbackToBottom = false, focusTarget = false, updateHash = true } = options;
  const element = document.querySelector(selector);

  if (!element && !fallbackToBottom) {
    return;
  }

  const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const startY = window.scrollY;

  let targetY: number;
  if (selector === "#inicio") {
    targetY = 0;
  } else if (element) {
    const offsetTop = readRootScrollPaddingTop();
    const rawTargetY = startY + element.getBoundingClientRect().top - offsetTop;
    targetY = Math.min(maxScrollY, Math.max(0, rawTargetY));
  } else {
    targetY = maxScrollY;
  }

  if (updateHash && selector.startsWith("#")) {
    try {
      window.history.replaceState(null, "", selector);
    } catch {
      // Ignora ambientes restritos onde replaceState não é permitido
    }
  }

  cancelActiveScroll();
  const scrollId = activeScrollId;
  const distance = Math.abs(targetY - startY);

  if (distance < 1) {
    if (focusTarget) {
      focusElementSafely(element);
    }
    return;
  }

  let wasCancelled = false;

  const handleUserInterrupt = () => {
    wasCancelled = true;
    cancelActiveScroll();
  };

  const handleKeyInterrupt = (event: KeyboardEvent) => {
    if (SCROLL_CANCEL_KEYS.has(event.key)) {
      handleUserInterrupt();
    }
  };

  window.addEventListener("wheel", handleUserInterrupt, { passive: true });
  window.addEventListener("touchstart", handleUserInterrupt, { passive: true });
  window.addEventListener("keydown", handleKeyInterrupt);

  removeInterruptListeners = () => {
    window.removeEventListener("wheel", handleUserInterrupt);
    window.removeEventListener("touchstart", handleUserInterrupt);
    window.removeEventListener("keydown", handleKeyInterrupt);
  };

  const duration = Math.min(
    MAX_DURATION_S,
    Math.max(MIN_DURATION_S, BASE_DURATION_S + distance / SCROLL_SPEED_PX_PER_S),
  );

  activeAnimation = animate(startY, targetY, {
    duration,
    ease: EASE_SMOOTH,
    onUpdate: (latest) => {
      if (scrollId !== activeScrollId) return;
      window.scrollTo({ top: latest, behavior: "instant" });
    },
    onComplete: () => {
      if (scrollId !== activeScrollId) return;
      removeInterruptListeners?.();
      removeInterruptListeners = null;
      activeAnimation = null;

      if (!wasCancelled && focusTarget) {
        const finalElement = document.querySelector(selector) ?? element;
        focusElementSafely(finalElement);
      }
    },
  });
}
