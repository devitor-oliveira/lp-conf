import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { HeroFloatingPills } from "@/components/Carrosel/HeroFloatingPills/HeroFloatingPills";
import { ResponsivePicture } from "@/components/ui";
import { HERO_IMAGE_SIZES } from "@/utils/constants";
import type { Slide } from "@/utils/mockdata";
import styles from "./HeroProductStage.module.scss";

type FloatStageCssVars = CSSProperties & {
  "--cutout-shadow-bottom"?: string;
  "--cutout-offset-x"?: string;
  "--cutout-offset-y"?: string;
};

export interface HeroProductStageProps {
  readonly slide: Slide;
  readonly isFirstSlide: boolean;
  readonly isCompactViewport?: boolean;
  readonly isViewportActive?: boolean;
  readonly onInteractionChange?: (active: boolean) => void;
}

export function HeroProductStage({
  slide,
  isFirstSlide,
  isCompactViewport = false,
  isViewportActive = true,
  onInteractionChange,
}: HeroProductStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !onInteractionChange) return;

    const handleEnter = () => onInteractionChange(true);
    const handleLeave = () => onInteractionChange(false);

    stage.addEventListener("mouseenter", handleEnter);
    stage.addEventListener("mouseleave", handleLeave);
    return () => {
      stage.removeEventListener("mouseenter", handleEnter);
      stage.removeEventListener("mouseleave", handleLeave);
    };
  }, [onInteractionChange]);

  useEffect(() => {
    if (isCompactViewport) return;

    const node = frameRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setFrameSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, [isCompactViewport]);

  const cutoutScale = slide.cutoutScale ?? 1;
  const floatStageStyle: FloatStageCssVars | undefined =
    slide.cutoutShadowBottom || slide.cutoutOffsetX || slide.cutoutOffsetY
      ? {
          ...(slide.cutoutShadowBottom
            ? { "--cutout-shadow-bottom": slide.cutoutShadowBottom }
            : {}),
          ...(slide.cutoutOffsetX ? { "--cutout-offset-x": slide.cutoutOffsetX } : {}),
          ...(slide.cutoutOffsetY ? { "--cutout-offset-y": slide.cutoutOffsetY } : {}),
        }
      : undefined;

  return (
    <div className={styles.canvas}>
      <div ref={stageRef} className={styles.floatStage} style={floatStageStyle}>
        <div className={styles.cutoutGroundShadow} aria-hidden="true" />
        <div ref={frameRef} className={styles.cutoutFrame}>
          <AnimatePresence mode="sync" initial={false}>
            <ResponsivePicture key={`img-${slide.id}`} asset={slide.image} sizes={HERO_IMAGE_SIZES}>
              <m.img
                src={slide.image.img.src}
                alt={slide.alt ?? slide.name}
                width={slide.image.img.w}
                height={slide.image.img.h}
                decoding="async"
                loading={isFirstSlide ? undefined : "lazy"}
                fetchPriority={isFirstSlide ? "high" : undefined}
                initial={{
                  x: 64,
                  opacity: 0,
                  scale: cutoutScale * 0.96,
                }}
                animate={{
                  x: 0,
                  opacity: 1,
                  scale: cutoutScale,
                }}
                exit={{
                  x: -64,
                  opacity: 0,
                  scale: cutoutScale * 0.96,
                }}
                transition={{
                  duration: 0.75,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            </ResponsivePicture>
          </AnimatePresence>

          {!isCompactViewport && (
            <HeroFloatingPills
              key={slide.id}
              pills={slide.floatingPills ?? []}
              stageWidth={frameSize.width}
              stageHeight={frameSize.height}
              cutoutScale={cutoutScale}
              isViewportActive={isViewportActive}
            />
          )}
        </div>
      </div>
    </div>
  );
}
