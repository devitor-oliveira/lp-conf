import type { MouseEvent } from "react";
import { BrandMark } from "@/components/BrandMark";
import { NotchContainer } from "@/components/Notch";
import { NAV_SECTIONS } from "@/hooks";
import styles from "./Header.module.scss";

const HEADER_LEFT_FILLET = 32; // Equivalente ao token --radius-max (2rem) da Hero

export interface DesktopNavProps {
  /** Encaminha o elemento ancorado para o scrollspy */
  readonly notchRef: (element: HTMLElement | null) => void;
  /** Oculta o header ancorado e o remove da ordem de tabulação */
  readonly isHidden: boolean;
  /** Offset até a borda da janela em pixels */
  readonly offset: number;
  /** Angulação máxima da rampa suave do entalhe em graus */
  readonly angle: number | string;
  /** Raio convexo inferior desejado em pixels */
  readonly radiusBottom: number;
  /** Altura líquida do entalhe em pixels */
  readonly notchHeight: number;
  /** Classe externa opcional vinda do Header */
  readonly className?: string;
  /** Intercepta o clique do link para rolagem suave */
  readonly onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}

/**
 * Header ancorado no desktop (> 900px): entalhe `smooth` em `top-left`,
 * com monograma inline e navegação por seções.
 */
export function DesktopNav({
  notchRef,
  isHidden,
  offset,
  angle,
  radiusBottom,
  notchHeight,
  className,
  onNavigate,
}: DesktopNavProps) {
  const composedClassName = [styles.header, className].filter(Boolean).join(" ");

  return (
    <NotchContainer
      ref={notchRef}
      as="header"
      placement="top-left"
      variant="smooth"
      angle={angle}
      radius={radiusBottom}
      smoothHeight={notchHeight}
      filletSize={HEADER_LEFT_FILLET}
      offsetX={offset}
      offsetY={offset}
      className={composedClassName}
      aria-hidden={isHidden || undefined}
      inert={isHidden || undefined}
    >
      <div className={styles.desktopNavShell}>
        <BrandMark variant="inline" tabIndex={isHidden ? -1 : undefined} />
        <nav aria-label="Navegação principal">
          {NAV_SECTIONS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              tabIndex={isHidden ? -1 : undefined}
              onClick={(event) => onNavigate(event, link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </NotchContainer>
  );
}
