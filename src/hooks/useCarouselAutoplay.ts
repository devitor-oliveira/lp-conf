import { type MotionValue, useAnimationFrame, useMotionValue } from "motion/react";
import { useCallback, useRef, useState } from "react";

export type SlideChangeSource = "auto" | "manual";
export type SlideDirection = 1 | -1;

export interface UseCarouselAutoplayOptions {
  readonly totalSlides: number;
  readonly durationMs?: number;
  readonly isPaused: boolean;
}

export interface UseCarouselAutoplayReturn {
  readonly currentIndex: number;
  readonly direction: SlideDirection;
  readonly progress: MotionValue<number>;
  readonly lastChangeSource: SlideChangeSource;
  readonly selectSlide: (index: number, explicitDirection?: SlideDirection) => void;
}

/**
 * Gerencia o ciclo de autoplay, progresso contínuo e seleção manual de slides
 * sem disparar re-renders React a cada frame de animação.
 */
export function useCarouselAutoplay({
  totalSlides,
  durationMs = 8000,
  isPaused,
}: UseCarouselAutoplayOptions): UseCarouselAutoplayReturn {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<SlideDirection>(1);
  const [lastChangeSource, setLastChangeSource] = useState<SlideChangeSource>("auto");
  const currentIndexRef = useRef(0);
  const progress = useMotionValue(0);

  useAnimationFrame((_time, delta) => {
    if (isPaused || totalSlides <= 1) return;

    const nextProgress = progress.get() + delta / durationMs;

    if (nextProgress >= 1) {
      const nextIndex = (currentIndexRef.current + 1) % totalSlides;
      currentIndexRef.current = nextIndex;
      progress.set(0);
      setDirection(1);
      setLastChangeSource("auto");
      setCurrentIndex(nextIndex);
    } else {
      progress.set(nextProgress);
    }
  });

  const selectSlide = useCallback(
    (index: number, explicitDirection?: SlideDirection) => {
      if (totalSlides === 0) return;

      const normalizedIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      if (normalizedIndex === currentIndexRef.current) return;

      const nextDirection: SlideDirection =
        explicitDirection ?? (normalizedIndex > currentIndexRef.current ? 1 : -1);

      currentIndexRef.current = normalizedIndex;
      progress.set(0);
      setDirection(nextDirection);
      setLastChangeSource("manual");
      setCurrentIndex(normalizedIndex);
    },
    [progress, totalSlides],
  );

  return { currentIndex, direction, progress, lastChangeSource, selectSlide };
}
