import { useEffect, useState } from "react";

/**
 * Observa uma media query e retorna se ela corresponde ao viewport atual.
 * A resolução inicial é síncrona para evitar flicker no primeiro render.
 */
export function useCompactViewport(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQueryList = window.matchMedia(query);
    const update = () => setMatches(mediaQueryList.matches);
    update();
    mediaQueryList.addEventListener("change", update);
    return () => mediaQueryList.removeEventListener("change", update);
  }, [query]);

  return matches;
}
