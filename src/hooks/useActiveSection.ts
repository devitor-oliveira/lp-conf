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

    const footerEl = document.querySelector("footer");
    const sectionElements = NAV_SECTIONS.map((sec) => document.getElementById(sec.id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    const sectionObserver =
      sectionElements.length > 0
        ? new IntersectionObserver(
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
          )
        : null;

    if (sectionObserver) {
      for (const el of sectionElements) {
        sectionObserver.observe(el);
      }
    }

    const footerObserver = footerEl
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry) return;
            setIsFooterVisible(entry.isIntersecting);
          },
          { threshold: 0.12 },
        )
      : null;

    if (footerEl && footerObserver) {
      footerObserver.observe(footerEl);
    }

    return () => {
      sectionObserver?.disconnect();
      footerObserver?.disconnect();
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
