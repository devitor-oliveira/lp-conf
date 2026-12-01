import { ChevronUp, Menu, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { FocusEvent, MouseEvent, RefObject } from "react";
import type { NavSectionItem } from "@/hooks";
import styles from "./Header.module.scss";
import { HeaderPopover } from "./HeaderPopover";

export interface FloatingPillNavProps {
  /** Container da pill, usado no dismiss por fora-clique */
  readonly containerRef: RefObject<HTMLDivElement | null>;
  /** Trigger da pill, usado para devolver o foco no Escape */
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  /** Controla a entrada/saída animada da pill */
  readonly shouldShow: boolean;
  readonly isMenuOpen: boolean;
  /** Dispara o pulso de entrada único da pill */
  readonly shouldPulse: boolean;
  readonly activeSectionLabel: string;
  readonly activeSectionId: NavSectionItem["id"];
  readonly isDark: boolean;
  readonly onToggleMenu: () => void;
  readonly onToggleTheme: () => void;
  readonly onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  /** Fecha o menu quando o foco abandona o container */
  readonly onBlurCapture: (event: FocusEvent<HTMLElement>) => void;
  /** Encerra o pulso de entrada ao fim da animação */
  readonly onPulseEnd: () => void;
}

/**
 * Pill flutuante (bottom-left) exibida após o Hero: mostra a seção atual,
 * abre o popover de navegação rápida e alterna o tema.
 */
export function FloatingPillNav({
  containerRef,
  triggerRef,
  shouldShow,
  isMenuOpen,
  shouldPulse,
  activeSectionLabel,
  activeSectionId,
  isDark,
  onToggleMenu,
  onToggleTheme,
  onNavigate,
  onBlurCapture,
  onPulseEnd,
}: FloatingPillNavProps) {
  const floatingContainerClassName = [
    styles.floatingContainer,
    shouldPulse ? styles.entryPulse : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <AnimatePresence>
      {shouldShow && (
        <m.div
          ref={containerRef}
          key="floating-pill-nav"
          className={floatingContainerClassName}
          onBlurCapture={onBlurCapture}
          initial={{ y: 24, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.94 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
        >
          <button
            ref={triggerRef}
            type="button"
            className={styles.floatingPillTrigger}
            aria-expanded={isMenuOpen}
            aria-controls={isMenuOpen ? "floating-section-menu" : undefined}
            aria-label={`Seção atual: ${activeSectionLabel}. ${
              isMenuOpen ? "Fechar" : "Abrir"
            } menu de navegação`}
            onAnimationEnd={onPulseEnd}
            onClick={onToggleMenu}
          >
            {isMenuOpen ? (
              <X size={17} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Menu size={17} strokeWidth={2.2} aria-hidden="true" />
            )}
            <span className={styles.floatingPillLabel}>{activeSectionLabel}</span>
            <ChevronUp
              size={16}
              strokeWidth={2.2}
              className={`${styles.floatingChevron} ${
                isMenuOpen ? styles.floatingChevronOpen : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <m.div
                id="floating-section-menu"
                className={styles.floatingPopover}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <HeaderPopover
                  navAriaLabel="Navegação rápida entre seções"
                  activeSectionId={activeSectionId}
                  isDark={isDark}
                  onToggleTheme={onToggleTheme}
                  onNavigate={onNavigate}
                />
              </m.div>
            )}
          </AnimatePresence>
        </m.div>
      )}
    </AnimatePresence>
  );
}
