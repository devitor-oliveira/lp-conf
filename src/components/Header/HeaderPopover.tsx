import { Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";
import { NAV_SECTIONS, type NavSectionItem } from "@/hooks";
import styles from "./Header.module.scss";

export interface HeaderPopoverProps {
  /** Rótulo acessível da navegação — distingue o menu mobile do menu flutuante */
  readonly navAriaLabel: string;
  /** Seção atualmente ativa, usada para marcar `aria-current` */
  readonly activeSectionId: NavSectionItem["id"];
  /** Tema atual, usado para alternar ícone e rótulo do switch */
  readonly isDark: boolean;
  /** Alterna o tema */
  readonly onToggleTheme: () => void;
  /** Intercepta o clique do link para rolagem suave e fechamento do menu */
  readonly onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}

/**
 * Conteúdo interno compartilhado dos popovers do Header (menu mobile e pill flutuante):
 * navegação por seções, divisor e switch de tema. O wrapper animado permanece no consumidor.
 */
export function HeaderPopover({
  navAriaLabel,
  activeSectionId,
  isDark,
  onToggleTheme,
  onNavigate,
}: HeaderPopoverProps) {
  return (
    <>
      <nav aria-label={navAriaLabel} className={styles.popoverNav}>
        {NAV_SECTIONS.map((link) => {
          const isCurrent = activeSectionId === link.id;
          return (
            <a
              key={link.href}
              href={link.href}
              aria-current={isCurrent ? "location" : undefined}
              className={isCurrent ? styles.popoverLinkActive : styles.popoverLink}
              onClick={(event) => onNavigate(event, link.href)}
            >
              {link.label}
            </a>
          );
        })}
      </nav>

      <div className={styles.popoverDivider} aria-hidden="true" />

      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        className={styles.popoverThemeButton}
        onClick={onToggleTheme}
      >
        {isDark ? (
          <Sun size={16} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <Moon size={16} strokeWidth={2.2} aria-hidden="true" />
        )}
        <span>{isDark ? "Tema Claro" : "Tema Escuro"}</span>
      </button>
    </>
  );
}
