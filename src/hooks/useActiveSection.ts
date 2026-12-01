import { useEffect, useState } from "react";

export interface NavSectionItem {
  readonly id: "inicio" | "conheca" | "cardapio" | "encomende";
  readonly href: `#${"inicio" | "conheca" | "cardapio" | "encomende"}`;
  readonly label: string;
}

export const NAV_SECTIONS: readonly NavSectionItem[] = [
  { id: "inicio", href: "#inicio", label: "Início" },
  { id: "conheca", href: "#conheca", label: "Conheça" },
  { id: "cardapio", href: "#cardapio", label: "Cardápio" },
  { id: "encomende", href: "#encomende", label: "Encomende Já" },
] as const;

export interface UseActiveSectionReturn {
  readonly activeSectionId: NavSectionItem["id"];
  readonly activeSectionLabel: string;
  readonly isPastHero: boolean;
  readonly isFooterVisible: boolean;
  readonly isMobileInputFocused: boolean;
}

function isTextFormControl(target: EventTarget | null): boolean {
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
    return true;
  }
  if (target instanceof HTMLInputElement) {
    return target.type !== "radio" && target.type !== "checkbox" && target.type !== "button";
  }
  return false;
}

export function useActiveSection(dockedHeaderElement?: HTMLElement | null): UseActiveSectionReturn {
  const [activeSectionId, setActiveSectionId] = useState<NavSectionItem["id"]>("inicio");
  const [isPastHero, setIsPastHero] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [isMobileInputFocused, setIsMobileInputFocused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    const targetHeader = dockedHeaderElement ?? document.querySelector<HTMLElement>("header");
    if (!targetHeader) {
      return;
    }

    const headerObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const isPastTop = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
        setIsPastHero(isPastTop);
      },
      { threshold: 0 },
    );

    headerObserver.observe(targetHeader);

    return () => {
      headerObserver.disconnect();
    };
  }, [dockedHeaderElement]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const matched = NAV_SECTIONS.find((sec) => sec.id === entry.target.id);
            if (matched) {
              setActiveSectionId(matched.id);
            }
          }
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0 },
    );

    const footerObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setIsFooterVisible(entry.isIntersecting);
      },
      { threshold: 0.12 },
    );

    let observedSections = new Set<HTMLElement>();
    let observedFooter: HTMLElement | null = null;

    const syncObservedTargets = () => {
      const nextSections = new Set(
        NAV_SECTIONS.map((sec) => document.getElementById(sec.id)).filter(
          (el): el is HTMLElement => el !== null,
        ),
      );

      for (const prevEl of observedSections) {
        if (!nextSections.has(prevEl)) {
          sectionObserver.unobserve(prevEl);
        }
      }
      for (const nextEl of nextSections) {
        if (!observedSections.has(nextEl)) {
          sectionObserver.observe(nextEl);
        }
      }
      observedSections = nextSections;

      const nextFooter = document.querySelector("footer");
      if (observedFooter !== nextFooter) {
        if (observedFooter) {
          footerObserver.unobserve(observedFooter);
        }
        if (nextFooter) {
          footerObserver.observe(nextFooter);
        }
        observedFooter = nextFooter;
      }
    };

    syncObservedTargets();

    const mutationObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            syncObservedTargets();
          })
        : null;

    if (mutationObserver) {
      const mainContainer = document.getElementById("conteudo");
      if (mainContainer) {
        mutationObserver.observe(mainContainer, { childList: true });
      }
      const footerParent = document.querySelector("footer")?.parentElement ?? document.body;
      if (footerParent && footerParent !== mainContainer) {
        mutationObserver.observe(footerParent, { childList: true });
      }
    }

    return () => {
      mutationObserver?.disconnect();
      sectionObserver.disconnect();
      footerObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") {
      return;
    }

    let blurTimeoutId: number | null = null;

    const isCompactOrTouch = () =>
      window.matchMedia("(max-width: 56.25rem)").matches ||
      window.matchMedia("(pointer: coarse)").matches;

    const handleFocusIn = (event: FocusEvent) => {
      if (blurTimeoutId !== null) {
        window.clearTimeout(blurTimeoutId);
        blurTimeoutId = null;
      }
      if (isCompactOrTouch() && isTextFormControl(event.target)) {
        setIsMobileInputFocused(true);
      }
    };

    const handleFocusOut = () => {
      if (blurTimeoutId !== null) {
        window.clearTimeout(blurTimeoutId);
      }
      blurTimeoutId = window.setTimeout(() => {
        const activeEl = document.activeElement;
        if (!isCompactOrTouch() || !isTextFormControl(activeEl)) {
          setIsMobileInputFocused(false);
        }
        blurTimeoutId = null;
      }, 80);
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      if (blurTimeoutId !== null) {
        window.clearTimeout(blurTimeoutId);
      }
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  const activeSectionLabel =
    NAV_SECTIONS.find((sec) => sec.id === activeSectionId)?.label ?? "Início";

  return {
    activeSectionId,
    activeSectionLabel,
    isPastHero,
    isFooterVisible,
    isMobileInputFocused,
  };
}
