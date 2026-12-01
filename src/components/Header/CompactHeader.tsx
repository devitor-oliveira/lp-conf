import { Menu, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { FocusEvent, MouseEvent, RefObject } from "react";
import { NotchContainer } from "@/components/Notch";
import type { NavSectionItem } from "@/hooks";
import styles from "./Header.module.scss";
import { HeaderPopover } from "./HeaderPopover";

export interface CompactHeaderProps {
  /** Container que agrupa o notch e o popover mobile, usado no dismiss por fora-clique */
  readonly containerRef: RefObject<HTMLDivElement | null>;
  /** Encaminha o elemento ancorado para o scrollspy */
  readonly notchRef: (element: HTMLElement | null) => void;
  /** Trigger do menu, usado para devolver o foco no Escape */
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly isMenuOpen: boolean;
  /** Oculta o header ancorado e o remove da ordem de tabulação */
  readonly isHidden: boolean;
  /** Offset até a borda da janela em pixels */
  readonly offset: number;
  /** Classe externa opcional vinda do Header */
  readonly className?: string;
  readonly activeSectionId: NavSectionItem["id"];
  readonly isDark: boolean;
  readonly onToggleMenu: () => void;
  readonly onToggleTheme: () => void;
  readonly onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  /** Fecha o menu quando o foco abandona o container */
  readonly onBlurCapture: (event: FocusEvent<HTMLElement>) => void;
}

/**
 * Header ancorado no mobile/tablet (<= 900px): entalhe `classic` em `top-left`,
 * com trigger hambúrguer e popover de navegação + tema.
 */
export function CompactHeader({
  containerRef,
  notchRef,
  triggerRef,
  isMenuOpen,
  isHidden,
  offset,
  className,
  activeSectionId,
  isDark,
  onToggleMenu,
  onToggleTheme,
  onNavigate,
  onBlurCapture,
}: CompactHeaderProps) {
  const composedClassName = [styles.header, styles.compactHeader, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={containerRef} className={styles.compactHeaderAnchor} onBlurCapture={onBlurCapture}>
      <NotchContainer
        ref={notchRef}
        as="header"
        placement="top-left"
        variant="classic"
        concentric={{
          innerRadius: 22,
          paddingOuter: 8,
          paddingInner: offset,
        }}
        offsetX={offset}
        offsetY={offset}
        className={composedClassName}
        aria-hidden={isHidden || undefined}
        inert={isHidden || undefined}
      >
        <button
          ref={triggerRef}
          type="button"
          className={styles.mobileMenuTrigger}
          aria-expanded={isMenuOpen}
          aria-controls={isMenuOpen ? "hero-mobile-menu" : undefined}
          aria-label={isMenuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
          tabIndex={isHidden ? -1 : undefined}
          onClick={onToggleMenu}
        >
          {isMenuOpen ? (
            <X size={20} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Menu size={20} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </NotchContainer>

      <AnimatePresence>
        {isMenuOpen && !isHidden && (
          <m.div
            id="hero-mobile-menu"
            className={styles.mobilePopover}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeaderPopover
              navAriaLabel="Navegação principal"
              activeSectionId={activeSectionId}
              isDark={isDark}
              onToggleTheme={onToggleTheme}
              onNavigate={onNavigate}
            />
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
