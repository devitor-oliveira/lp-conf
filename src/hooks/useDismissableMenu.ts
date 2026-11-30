import { type FocusEvent, type RefObject, useEffect, useRef } from "react";

export interface UseDismissableMenuOptions {
  /** Habilita os listeners globais de dismiss apenas enquanto o menu estiver aberto */
  enabled: boolean;
  /** Container do menu; clique fora dele fecha */
  containerRef: RefObject<HTMLElement | null>;
  /** Trigger que recebe o foco de volta ao fechar por Escape */
  triggerRef: RefObject<HTMLElement | null>;
  /** Fecha o menu */
  onClose: () => void;
}

export interface UseDismissableMenuReturn {
  /** Fecha o menu quando o foco abandona o container */
  handleBlurCapture: (event: FocusEvent<HTMLElement>) => void;
}

/**
 * Centraliza os três mecanismos de dismiss de um menu (clique fora, Escape e blur),
 * preservando o retorno de foco ao trigger no Escape.
 */
export function useDismissableMenu({
  enabled,
  containerRef,
  triggerRef,
  onClose,
}: UseDismissableMenuOptions): UseDismissableMenuReturn {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!enabled) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        onCloseRef.current();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, containerRef, triggerRef]);

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
      onCloseRef.current();
    }
  };

  return { handleBlurCapture };
}
