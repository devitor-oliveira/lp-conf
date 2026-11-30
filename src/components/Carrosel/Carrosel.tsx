import { type PointerEvent, useEffect, useRef, useState } from "react";
import styles from "@/components/Carrosel/Carrosel.module.scss";
import { useCarouselAutoplay } from "@/hooks";
import { SLIDES } from "@/utils/mockdata";
import CarroselDock from "./CarroselDock/CarroselDock";
import CarroselProgress from "./CarroselProgress/CarroselProgress";
import { HeroProductStage } from "./HeroProductStage/HeroProductStage";
import { HeroSlideContent } from "./HeroSlideContent/HeroSlideContent";

const AUTO_PLAY_DURATION = 8000;
const PROGRESS_NOTCH_HEIGHT = 32;
const PROGRESS_NOTCH_ANGLE = 48;
const PROGRESS_RADIUS_BOTTOM = 32;

const COMPACT_PROGRESS_NOTCH_HEIGHT = 22;
const COMPACT_PROGRESS_NOTCH_ANGLE = 56;
const COMPACT_PROGRESS_RADIUS_BOTTOM = 18;
const COMPACT_MEDIA_QUERY = "(max-width: 56.25rem)";
const MOBILE_MEDIA_QUERY = "(max-width: 40rem)";
const SWIPE_THRESHOLD_PX = 48;
const SWIPE_DIRECTION_RATIO = 1.35;

export interface CarroselProps {
  /** Angulação máxima da rampa suave do entalhe central (padrão: 48) */
  readonly notchAngle?: number | string;
  readonly onSlideColorChange?: (colorToken: string) => void;
  readonly phone?: string;
  readonly whatsappMessage?: string;
}

interface SwipeStartPoint {
  readonly x: number;
  readonly y: number;
  readonly pointerId: number;
}

export function Carrosel({
  notchAngle = PROGRESS_NOTCH_ANGLE,
  onSlideColorChange,
  phone,
  whatsappMessage,
}: CarroselProps) {
  const [isContentInteracting, setIsContentInteracting] = useState(false);
  const [isStageInteracting, setIsStageInteracting] = useState(false);
  const [isDockActive, setIsDockActive] = useState(false);
  const [isProgressHovered, setIsProgressHovered] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
  });
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  const swipeStartRef = useRef<SwipeStartPoint | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(COMPACT_MEDIA_QUERY);
    const update = () => setIsCompactViewport(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(MOBILE_MEDIA_QUERY);
    const update = () => setIsMobileViewport(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  const isPaused = isContentInteracting || isStageInteracting || isDockActive || isProgressHovered;

  const { currentIndex, progress, lastChangeSource, selectSlide } = useCarouselAutoplay({
    totalSlides: SLIDES.length,
    durationMs: AUTO_PLAY_DURATION,
    isPaused,
  });

  const currentSlide = SLIDES[currentIndex];

  useEffect(() => {
    if (currentSlide?.surfaceColorToken) {
      onSlideColorChange?.(currentSlide.surfaceColorToken);
    }
  }, [currentSlide?.surfaceColorToken, onSlideColorChange]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    swipeStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.pointerId !== event.pointerId) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * SWIPE_DIRECTION_RATIO) {
      if (dx < 0) {
        selectSlide(currentIndex + 1);
      } else {
        selectSlide(currentIndex - 1);
      }
    }
  };

  const handlePointerCancel = () => {
    swipeStartRef.current = null;
  };

  const effectiveAngle = isCompactViewport ? COMPACT_PROGRESS_NOTCH_ANGLE : notchAngle;
  const effectiveNotchHeight = isCompactViewport
    ? COMPACT_PROGRESS_NOTCH_HEIGHT
    : PROGRESS_NOTCH_HEIGHT;
  const effectiveRadiusBottom = isCompactViewport
    ? COMPACT_PROGRESS_RADIUS_BOTTOM
    : PROGRESS_RADIUS_BOTTOM;

  return (
    <section
      className={styles.wrapper}
      aria-roledescription="carousel"
      aria-label="Destaques da Confeitaria"
    >
      <CarroselProgress
        slides={SLIDES}
        currentIndex={currentIndex}
        progress={progress}
        angle={effectiveAngle}
        notchHeight={effectiveNotchHeight}
        radiusBottom={effectiveRadiusBottom}
        isOverlay={isMobileViewport}
        onSelectSlide={selectSlide}
        onHoverChange={setIsProgressHovered}
      />

      {currentSlide && (
        <p
          className={styles.srOnly}
          aria-live={lastChangeSource === "manual" ? "polite" : "off"}
          aria-atomic="true"
        >
          Slide {currentSlide.number} de {SLIDES.length}: {currentSlide.name} — {currentSlide.title}
        </p>
      )}

      {currentSlide && (
        <div
          className={styles["content-wrapper"]}
          id="hero-slide-panel"
          role="tabpanel"
          aria-labelledby={`dock-tab-${currentSlide.id}`}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <HeroSlideContent
            slide={currentSlide}
            phone={phone}
            whatsappMessage={whatsappMessage}
            onInteractionChange={setIsContentInteracting}
          />

          <HeroProductStage
            slide={currentSlide}
            isFirstSlide={currentIndex === 0}
            onInteractionChange={setIsStageInteracting}
          />
        </div>
      )}

      <CarroselDock
        slides={SLIDES}
        currentIndex={currentIndex}
        onSelectSlide={selectSlide}
        onActiveChange={setIsDockActive}
        panelId="hero-slide-panel"
      />
    </section>
  );
}

export default Carrosel;
