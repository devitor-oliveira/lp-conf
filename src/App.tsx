import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { lazy, Suspense, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { Header } from "@/components/Header/Header";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Hero } from "@/sections/Hero";
import styles from "./App.module.scss";

const About = lazy(() => import("@/sections/About"));
const Menu = lazy(() => import("@/sections/Menu"));
const Order = lazy(() => import("@/sections/Order"));
const Footer = lazy(() => import("@/sections/Footer"));

export function App() {
  const [activeSurfaceColor, setActiveSurfaceColor] = useState<string>(
    "var(--color-surface-slide-1)",
  );

  return (
    <MotionConfig reducedMotion="never">
      <LazyMotion features={domAnimation} strict>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo principal
        </a>
        <Header />
        <ThemeToggle mobileBrandSlot={<BrandMark variant="emblem" />} />
        <main className={styles.main} id="conteudo" tabIndex={-1}>
          <Hero activeColor={activeSurfaceColor} onSlideColorChange={setActiveSurfaceColor} />
          <Suspense
            fallback={
              <section
                id="conheca"
                className={`${styles.sectionFallback} ${styles.sectionFallbackAbout}`}
              />
            }
          >
            <About />
          </Suspense>
          <Suspense
            fallback={
              <section
                id="cardapio"
                className={`${styles.sectionFallback} ${styles.sectionFallbackMenu}`}
              />
            }
          >
            <Menu />
          </Suspense>
          <Suspense
            fallback={
              <section
                id="encomende"
                className={`${styles.sectionFallback} ${styles.sectionFallbackOrder}`}
              />
            }
          >
            <Order />
          </Suspense>
        </main>
        <Suspense
          fallback={<footer className={`${styles.sectionFallback} ${styles.footerFallback}`} />}
        >
          <Footer />
        </Suspense>
      </LazyMotion>
    </MotionConfig>
  );
}
