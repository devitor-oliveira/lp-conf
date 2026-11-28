import { type ReactNode, useEffect, useState } from "react";
import { type ConcentricNotchConfig, NotchContainer } from "@/components/Notch";
import type { ThemeMode } from "@/hooks/useTheme";
import { ThemeSwitchPill } from "./ThemeSwitchPill";
import styles from "./ThemeToggle.module.scss";

const COMPACT_MEDIA_QUERY = "(max-width: 56.25rem)";

export interface ThemeToggleProps {
  /** Classe CSS adicional opcional para o container entalhado */
  className?: string;
  /** Raio externo explícito (usado quando em modo manual, ex.: Sandbox) */
  radius?: number | string;
  /** Tamanho do filete côncavo explícito (usado quando em modo manual) */
  filletSize?: number | string;
  /** Configuração concêntrica customizada opcional */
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
  radius,
  filletSize,
  concentric,
  offsetX = "var(--layout-stage-margin)",
  offsetY = "var(--layout-stage-margin)",
  dropShadow,
  onThemeChange,
  mobileBrandSlot,
}: ThemeToggleProps) {
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (!mobileBrandSlot || typeof window === "undefined") return false;
    return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (!mobileBrandSlot || typeof window === "undefined") return;
    const mql = window.matchMedia(COMPACT_MEDIA_QUERY);
    const update = () => setIsCompactViewport(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [mobileBrandSlot]);

  const resolvedConcentric: ConcentricNotchConfig | undefined =
    radius !== undefined || filletSize !== undefined
      ? concentric
      : (concentric ?? {
          innerRadius: "var(--toggle-inner-radius, 20px)",
          paddingOuter: "var(--toggle-pad-outer, 8px)",
          paddingInner: offsetX,
        });

  const composedClassName = [styles.toggleContainer, className].filter(Boolean).join(" ");
  const showMobileBrand = Boolean(mobileBrandSlot && isCompactViewport);

  return (
    <NotchContainer
      as="div"
      placement="top-right"
      className={composedClassName}
      data-mobile-brand={showMobileBrand ? "true" : undefined}
      radius={radius}
      filletSize={filletSize}
      concentric={resolvedConcentric}
      offsetX={offsetX}
      offsetY={offsetY}
      dropShadow={dropShadow}
    >
      {showMobileBrand ? mobileBrandSlot : <ThemeSwitchPill onThemeChange={onThemeChange} />}
    </NotchContainer>
  );
}

export default ThemeToggle;
