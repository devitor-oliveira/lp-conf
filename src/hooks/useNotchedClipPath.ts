import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";
import {
  generateMultiNotchedCardClipPath,
  type NotchedCardCornerSpec,
  type NotchedCardPlacement,
} from "@/utils/notch";

export interface NotchedCornerConfig {
  /** Canto entalhado do elemento recortado */
  readonly placement: NotchedCardPlacement;
  /** Wrapper do componente que ocupa o entalhe (conteúdo + colarinho); suas dimensões definem o recorte */
  readonly notchRef: RefObject<HTMLElement | null>;
  /** Raio interno do elemento (metade da altura ou border-radius real) */
  readonly innerRadius: number;
  /** Folga entre o elemento e a borda recortada */
  readonly paddingOuter: number;
}

export type UseNotchedClipPathOptions =
  | NotchedCornerConfig
  | {
      readonly notches: readonly NotchedCornerConfig[];
    };

function arraysEqual(a: readonly HTMLElement[], b: readonly HTMLElement[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Aplica um `clip-path` real (canal alpha) ao elemento alvo, suportando um ou múltiplos
 * entalhes concêntricos (`raio = innerRadius + paddingOuter`, `filete = innerRadius`)
 * sincronizados via `ResizeObserver` e rastreamento real dos nós DOM observados.
 */
export function useNotchedClipPath(
  targetRef: RefObject<HTMLElement | null>,
  options: UseNotchedClipPathOptions,
): void {
  const configs = "notches" in options ? options.notches : [options];
  const configsRef = useRef<readonly NotchedCornerConfig[]>(configs);
  configsRef.current = configs;

  const configKey = configs
    .map((cfg) => `${cfg.placement}:${cfg.innerRadius}:${cfg.paddingOuter}`)
    .join("|");

  const observerRef = useRef<ResizeObserver | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const observedTargetRef = useRef<HTMLElement | null>(null);
  const observedNotchesRef = useRef<readonly HTMLElement[]>([]);
  const lastConfigKeyRef = useRef<string>("");

  const disconnectObserver = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    if (observedTargetRef.current) {
      observedTargetRef.current.style.clipPath = "";
      observedTargetRef.current = null;
    }
    observedNotchesRef.current = [];
  }, []);

  useLayoutEffect(() => {
    const target = targetRef.current;
    const activeConfigs = configsRef.current;
    if (!target || !configKey || activeConfigs.length === 0) {
      disconnectObserver();
      return;
    }

    const observedNotches = activeConfigs
      .map((cfg) => cfg.notchRef.current)
      .filter((el): el is HTMLElement => el !== null);

    if (observedNotches.length !== activeConfigs.length) {
      disconnectObserver();
      return;
    }

    const applyClipPath = () => {
      const currentTarget = targetRef.current;
      if (!currentTarget) return;

      const cornerRadius =
        Number.parseFloat(getComputedStyle(currentTarget).borderTopLeftRadius) || 0;
      const notchSpecs: NotchedCardCornerSpec[] = [];

      for (const cfg of configsRef.current) {
        const notchEl = cfg.notchRef.current;
        if (!notchEl) continue;

        notchSpecs.push({
          placement: cfg.placement,
          notchWidth: notchEl.offsetWidth,
          notchHeight: notchEl.offsetHeight,
          notchRadius: cfg.innerRadius + cfg.paddingOuter,
          notchFillet: cfg.innerRadius,
        });
      }

      const clipPath = generateMultiNotchedCardClipPath({
        width: currentTarget.offsetWidth,
        height: currentTarget.offsetHeight,
        cornerRadius,
        notches: notchSpecs,
      });

      currentTarget.style.clipPath = clipPath ?? "";
    };

    const nodesChanged =
      observedTargetRef.current !== target ||
      !arraysEqual(observedNotchesRef.current, observedNotches) ||
      lastConfigKeyRef.current !== configKey;

    if (nodesChanged) {
      disconnectObserver();
      observedTargetRef.current = target;
      observedNotchesRef.current = observedNotches;
      lastConfigKeyRef.current = configKey;

      applyClipPath();

      if (typeof ResizeObserver !== "undefined") {
        const observer = new ResizeObserver(() => {
          if (rafIdRef.current !== null) return;
          rafIdRef.current = window.requestAnimationFrame(() => {
            rafIdRef.current = null;
            applyClipPath();
          });
        });

        observer.observe(target);
        for (const notchEl of observedNotches) {
          observer.observe(notchEl);
        }
        observerRef.current = observer;
      }
    } else if (target.style.clipPath === "") {
      applyClipPath();
    }
  });

  useLayoutEffect(() => {
    return () => {
      disconnectObserver();
    };
  }, [disconnectObserver]);
}
