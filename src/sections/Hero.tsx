import type { CSSProperties } from "react";
import Carrosel from "@/components/Carrosel/Carrosel";
import styles from "./Hero.module.scss";

type HeroCssVars = CSSProperties & {
  "--hero-stage-bg": string;
};

export interface HeroProps {
  onSlideColorChange?: (colorToken: string) => void;
  activeColor?: string;
}

export function Hero({ onSlideColorChange, activeColor }: HeroProps) {
  const resolvedSurface = activeColor || "var(--color-surface-slide-1)";
  const heroStyle: HeroCssVars = {
    backgroundColor: resolvedSurface,
    "--hero-stage-bg": resolvedSurface,
  };

  return (
    <section className={styles.hero} id="inicio" aria-labelledby="hero-title" style={heroStyle}>
      <Carrosel onSlideColorChange={onSlideColorChange} />
    </section>
  );
}
