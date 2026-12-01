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

interface SizeSnapshot {
  readonly width: number;
  readonly height: number;
}

interface ObservedInstance {
  readonly target: HTMLElement;
  readonly getConfigs: () => readonly NotchedCornerConfig[];
  readonly sizes: Map<HTMLElement, SizeSnapshot>;
  cornerRadius: number | null;
  cornerRadiusDirty: boolean;
  lastAppliedClipPath: string | null;
}

const elementToInstances = new Map<HTMLElement, Set<ObservedInstance>>();
const lastKnownSizes = new WeakMap<HTMLElement, SizeSnapshot>();
let sharedObserver: ResizeObserver | null = null;

function readEntryBorderBoxSize(entry: ResizeObserverEntry): SizeSnapshot {
  const rawBorderBox = entry.borderBoxSize;
  const boxSize = Array.isArray(rawBorderBox) ? rawBorderBox[0] : rawBorderBox;
  if (boxSize && typeof boxSize.inlineSize === "number" && typeof boxSize.blockSize === "number") {
    return {
      width: boxSize.inlineSize,
      height: boxSize.blockSize,
    };
  }
  const rect = entry.target.getBoundingClientRect();
  return {
    width: rect.width,
    height: rect.height,
  };
}

function flushInstances(affected: ReadonlySet<ObservedInstance>): void {
  const pendingWrites: Array<{ readonly instance: ObservedInstance; readonly clipPath: string }> =
    [];

  // Fase 1 (Read): lê dimensões cacheadas e cornerRadius antes de qualquer escrita de estilo.
  for (const instance of affected) {
    if (!instance.target.isConnected) continue;

    const targetSize = instance.sizes.get(instance.target);
    if (!targetSize) continue;

    const configs = instance.getConfigs();
    const notchSpecs: NotchedCardCornerSpec[] = [];
    let missingNotchSize = false;

    for (const cfg of configs) {
      const notchEl = cfg.notchRef.current;
      if (!notchEl) {
        missingNotchSize = true;
        break;
      }

      const notchSize = instance.sizes.get(notchEl);
      if (!notchSize) {
        missingNotchSize = true;
        break;
      }

      notchSpecs.push({
        placement: cfg.placement,
        notchWidth: notchSize.width,
        notchHeight: notchSize.height,
        notchRadius: cfg.innerRadius + cfg.paddingOuter,
        notchFillet: cfg.innerRadius,
      });
    }

    if (missingNotchSize || notchSpecs.length === 0) continue;

    if (instance.cornerRadiusDirty || instance.cornerRadius === null) {
      instance.cornerRadius =
        Number.parseFloat(getComputedStyle(instance.target).borderTopLeftRadius) || 0;
      instance.cornerRadiusDirty = false;
    }

    const nextClipPath =
      generateMultiNotchedCardClipPath({
        width: targetSize.width,
        height: targetSize.height,
        cornerRadius: instance.cornerRadius,
        notches: notchSpecs,
      }) ?? "";

    pendingWrites.push({ instance, clipPath: nextClipPath });
  }

  // Fase 2 (Write): aplica clip-path apenas quando o valor calculado muda.
  for (const { instance, clipPath } of pendingWrites) {
    if (instance.lastAppliedClipPath !== clipPath) {
      instance.target.style.clipPath = clipPath;
      instance.lastAppliedClipPath = clipPath;
    }
  }
}

function handleResizeEntries(entries: readonly ResizeObserverEntry[]): void {
  const affected = new Set<ObservedInstance>();

  for (const entry of entries) {
    if (!(entry.target instanceof HTMLElement)) continue;
    const instances = elementToInstances.get(entry.target);
    if (!instances || instances.size === 0) continue;

    const snapshot = readEntryBorderBoxSize(entry);
    lastKnownSizes.set(entry.target, snapshot);

    for (const instance of instances) {
      instance.sizes.set(entry.target, snapshot);
      if (entry.target === instance.target) {
        instance.cornerRadiusDirty = true;
      }
      affected.add(instance);
    }
  }

  if (affected.size > 0) {
    flushInstances(affected);
  }
}

function getSharedResizeObserver(): ResizeObserver | null {
  if (typeof ResizeObserver === "undefined") return null;
  if (!sharedObserver) {
    sharedObserver = new ResizeObserver(handleResizeEntries);
  }
  return sharedObserver;
}

function registerInstance(instance: ObservedInstance, elements: readonly HTMLElement[]): void {
  const observer = getSharedResizeObserver();
  if (!observer) return;

  for (const el of elements) {
    let set = elementToInstances.get(el);
    const alreadyObserved = set !== undefined && set.size > 0;
    if (!set) {
      set = new Set();
      elementToInstances.set(el, set);
    }
    set.add(instance);

    if (alreadyObserved) {
      const cached = lastKnownSizes.get(el);
      if (cached) {
        instance.sizes.set(el, cached);
      }
    } else {
      observer.observe(el, { box: "border-box" });
    }
  }

  flushInstances(new Set([instance]));
}

function unregisterInstance(
  instance: ObservedInstance,
  elements: readonly HTMLElement[],
  clearClipPath = true,
): void {
  for (const el of elements) {
    const set = elementToInstances.get(el);
    if (!set) continue;
    set.delete(instance);
    if (set.size === 0) {
      elementToInstances.delete(el);
      sharedObserver?.unobserve(el);
    }
  }

  if (elementToInstances.size === 0 && sharedObserver) {
    sharedObserver.disconnect();
    sharedObserver = null;
  }

  instance.sizes.clear();
  if (clearClipPath) {
    instance.target.style.clipPath = "";
  }
  instance.lastAppliedClipPath = null;
}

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
 * via um único `ResizeObserver` compartilhado (pós-layout / pré-paint, sem reflow forçado).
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

  const instanceRef = useRef<ObservedInstance | null>(null);
  const observedTargetRef = useRef<HTMLElement | null>(null);
  const observedElementsRef = useRef<readonly HTMLElement[]>([]);
  const lastConfigKeyRef = useRef<string>("");

  const disconnectObserver = useCallback((clearClipPath = true) => {
    if (instanceRef.current) {
      unregisterInstance(instanceRef.current, observedElementsRef.current, clearClipPath);
      instanceRef.current = null;
    }
    observedTargetRef.current = null;
    observedElementsRef.current = [];
    lastConfigKeyRef.current = "";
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

    const nextElements: HTMLElement[] = [target];
    for (const notchEl of observedNotches) {
      if (!nextElements.includes(notchEl)) {
        nextElements.push(notchEl);
      }
    }

    const sameNodes =
      observedTargetRef.current === target &&
      arraysEqual(observedElementsRef.current, nextElements);

    if (sameNodes && instanceRef.current) {
      if (lastConfigKeyRef.current !== configKey) {
        lastConfigKeyRef.current = configKey;
        flushInstances(new Set([instanceRef.current]));
      }
      return;
    }

    disconnectObserver(observedTargetRef.current !== target);

    const instance: ObservedInstance = {
      target,
      getConfigs: () => configsRef.current,
      sizes: new Map(),
      cornerRadius: null,
      cornerRadiusDirty: true,
      lastAppliedClipPath: null,
    };

    instanceRef.current = instance;
    observedTargetRef.current = target;
    observedElementsRef.current = nextElements;
    lastConfigKeyRef.current = configKey;

    registerInstance(instance, nextElements);
  }, [targetRef, configKey, disconnectObserver]);

  useLayoutEffect(() => {
    return () => {
      disconnectObserver();
    };
  }, [disconnectObserver]);
}
