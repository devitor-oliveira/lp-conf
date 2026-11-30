import type { MouseEvent } from "react";
import { scrollToSection } from "@/utils/scrollToSection";
import styles from "./BrandMark.module.scss";

export interface BrandMarkProps {
  /** Variante visual: 'inline' para o header desktop, 'emblem' circular para o topo mobile */
  readonly variant?: "inline" | "emblem";
  /** Âncora de destino ao clicar no monograma (padrão: #inicio) */
  readonly href?: string;
  /** Controle opcional de foco por teclado (ex.: -1 quando o header ancorado estiver oculto) */
  readonly tabIndex?: number;
  /** Classe CSS adicional opcional */
  readonly className?: string;
}

export function BrandMark({
  variant = "inline",
  href = "#inicio",
  tabIndex,
  className,
}: BrandMarkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("#")) {
      event.preventDefault();
      scrollToSection(href, { focusTarget: true });
    }
  };

  if (variant === "emblem") {
    const emblemClassName = [styles.emblemMark, className].filter(Boolean).join(" ");

    return (
      <a href={href} tabIndex={tabIndex} onClick={handleClick} className={emblemClassName}>
        <span aria-hidden="true">MF</span>
        <span className={styles.srOnly}>Maison Flora — Voltar ao início</span>
      </a>
    );
  }

  const inlineClassName = [styles.inlineMark, className].filter(Boolean).join(" ");

  return (
    <a href={href} tabIndex={tabIndex} onClick={handleClick} className={inlineClassName}>
      <span className={styles.monogramBadge} aria-hidden="true">
        MF
      </span>
      <span className={styles.divider} aria-hidden="true" />
      <span className={styles.srOnly}>Maison Flora — Voltar ao início</span>
    </a>
  );
}
