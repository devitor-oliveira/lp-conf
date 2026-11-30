import { type ReactNode, useEffect, useState } from "react";
import {
  type ConcentricNotchConfig,
  NotchContainer,
  type NotchVariant,
} from "@/components/Notch";
import type { ThemeMode } from "@/hooks/useTheme";
import { readRootCssLengthPx } from "@/utils/notch";
import { ThemeSwitchPill } from "./ThemeSwitchPill";
import styles from "./ThemeToggle.module.scss";

const DEFAULT_STAGE_MARGIN_PX = 8; // Fallback para --layout-stage-margin (0.5rem)
// Curva espelhada e recalibrada para a pílula de 80×40px (innerRadius = 20px, colarinho = 12px):
const TOGGLE_NOTCH_ANGLE = 76; // Rampa mais curta que a do Header (60) e próxima do CarroselProgress
const TOGGLE_NOTCH_HEIGHT = 56; // 2 * innerRadius + paddingOuter + 4px (pill alinhada em Y = 12px)
const TOGGLE_RADIUS_BOTTOM = 36; // innerRadius 20 + paddingOuter 12
const TOGGLE_RIGHT_FILLET = 32; // Equivalente ao token --radius-max (2rem) da Hero
const COMPACT_MEDIA_QUERY = "(max-width: 56.25rem)";

export interface ThemeToggleProps {
  /** Classe CSS adicional opcional para o container entalhado */
  className?: string;
  /** Variante geométrica explícita; por padrão "smooth" no desktop e "classic" em <= 900px */
  variant?: NotchVariant;
  /** Angulação máxima da rampa do entalhe smooth em graus (padrão: 75) */
  angle?: number | string;
  /** Altura líquida do entalhe smooth em pixels (padrão: 56) */
  notchHeight?: number;
  /** Raio convexo inferior do entalhe smooth em pixels (padrão: 32) */
  radiusBottom?: number;
  /** Raio externo explícito (modo classic manual, ex.: Sandbox) */
  radius?: number | string;
  /** Tamanho do filete côncavo explícito (modo classic manual) */
  filletSize?: number | string;
  /** Configuração concêntrica customizada opcional (modo classic) */
  concentric?: ConcentricNotchConfig;
  /** Margem/offset horizontal em relação à seção adjacente (padrão: --layout-stage-margin) */
  offsetX?: number | string;
  /** Margem/offset vertical em relação à seção adjacente (padrão: --layout-stage-margin) */
  offsetY?: number | string;
  /** Sombra opcional compatível com contornos côncavos */
  dropShadow?: string;
  /** Callback opcional disparado ao alternar o tema */
  onThemeChange?: (theme: ThemeMode) => void;
  /** Conteúdo alternativo renderizado no entalhe top-right em viewports <= 900px (ex.: selo da marca) */
  mobileBrandSlot?: ReactNode;
}

export function ThemeToggle({
  className,
  variant,
  angle,
  notchHeight,
  radiusBottom,
  radius,
  filletSize,
  concentric,
  offsetX = "var(--layout-stage-margin)",
  offsetY = "var(--layout-stage-margin)",
  dropShadow,
  onThemeChange,
  mobileBrandSlot,
}: ThemeToggleProps) {
  const [stageMarginPx] = useState(() =>
    readRootCssLengthPx("--layout-stage-margin", DEFAULT_STAGE_MARGIN_PX),
  );
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(COMPACT_MEDIA_QUERY);
    const update = () => setIsCompactViewport(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  const resolvedVariant: NotchVariant =
    variant ?? (isCompactViewport ? "classic" : "smooth");
  const isSmooth = resolvedVariant === "smooth";

  // No modo smooth os offsets precisam ser numéricos para a trigonometria do SVG;
  // offsets explícitos em pixels têm precedência sobre o token.
  const smoothOffsetX = typeof offsetX === "number" ? offsetX : stageMarginPx;
  const smoothOffsetY = typeof offsetY === "number" ? offsetY : stageMarginPx;

  const hasClassicOverrides = radius !== undefined || filletSize !== undefined;
  const resolvedConcentric: ConcentricNotchConfig | undefined =
    concentric ??
    (hasClassicOverrides
      ? undefined
      : {
          innerRadius: "var(--toggle-inner-radius, 20px)",
          paddingOuter: "var(--toggle-pad-outer, 8px)",
          paddingInner: offsetX,
        });

  const composedClassName = [styles.toggleContainer, className]
    .filter(Boolean)
    .join(" ");
  const showMobileBrand = Boolean(mobileBrandSlot && isCompactViewport);

  return (
    <NotchContainer
      as="div"
      placement="top-right"
      variant={resolvedVariant}
      className={composedClassName}
      data-notch-variant={isSmooth ? "smooth" : undefined}
      data-mobile-brand={showMobileBrand ? "true" : undefined}
      angle={isSmooth ? (angle ?? TOGGLE_NOTCH_ANGLE) : undefined}
      smoothHeight={isSmooth ? (notchHeight ?? TOGGLE_NOTCH_HEIGHT) : undefined}
      radius={isSmooth ? (radiusBottom ?? TOGGLE_RADIUS_BOTTOM) : radius}
      filletSize={isSmooth ? (filletSize ?? TOGGLE_RIGHT_FILLET) : filletSize}
      concentric={isSmooth ? undefined : resolvedConcentric}
      offsetX={isSmooth ? smoothOffsetX : offsetX}
      offsetY={isSmooth ? smoothOffsetY : offsetY}
      dropShadow={dropShadow}
    >
      {showMobileBrand ? (
        mobileBrandSlot
      ) : (
        <ThemeSwitchPill onThemeChange={onThemeChange} />
      )}
    </NotchContainer>
  );
}

export default ThemeToggle;
