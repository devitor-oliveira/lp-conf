import { type MouseEvent, useEffect, useRef, useState } from "react";
import { useActiveSection, useCompactViewport, useDismissableMenu, useTheme } from "@/hooks";
import { readRootCssLengthPx } from "@/utils/notch";
import { scrollToSection } from "@/utils/scrollToSection";
import { CompactHeader } from "./CompactHeader";
import { DesktopNav } from "./DesktopNav";
import { FloatingPillNav } from "./FloatingPillNav";

const DEFAULT_STAGE_MARGIN_PX = 8; // Fallback para --layout-stage-margin (0.5rem)
const HEADER_NOTCH_ANGLE = 60;
const HEADER_NOTCH_HEIGHT = 48;
const HEADER_RADIUS_BOTTOM = 36;
const COMPACT_MEDIA_QUERY = "(max-width: 56.25rem)";

export interface HeaderProps {
  /** Define se o Header deve assumir o modo flutuante (opcional; se omitido, monitora a saída do header ancorado pelo topo da tela automaticamente) */
  isFloating?: boolean;
  /** Callback disparado quando o estado flutuante se altera */
  onFloatingChange?: (isFloating: boolean) => void;
  /** Classe CSS adicional opcional */
  className?: string;
  /** Margem/offset de referência em pixels até a seção adjacente (padrão: sincronizado com --layout-stage-margin) */
  offset?: number;
  /** Angulação máxima da rampa suave do entalhe em graus (padrão: 60) */
  angle?: number | string;
  /** Altura líquida do entalhe em pixels abaixo do offset superior (padrão: 48) */
  notchHeight?: number;
  /** Raio convexo inferior desejado em pixels (padrão: 36) */
  radiusBottom?: number;
}

export function Header({
  isFloating: isFloatingProp,
  onFloatingChange,
  className,
  offset,
  angle = HEADER_NOTCH_ANGLE,
  notchHeight = HEADER_NOTCH_HEIGHT,
  radiusBottom = HEADER_RADIUS_BOTTOM,
}: HeaderProps) {
  const [stageMarginPx] = useState(() =>
    readRootCssLengthPx("--layout-stage-margin", DEFAULT_STAGE_MARGIN_PX),
  );
  const resolvedOffset = offset ?? stageMarginPx;

  const [dockedHeaderEl, setDockedHeaderEl] = useState<HTMLElement | null>(null);
  const isCompactViewport = useCompactViewport(COMPACT_MEDIA_QUERY);

  const { activeSectionId, activeSectionLabel, isPastHero, isFooterVisible, isMobileInputFocused } =
    useActiveSection(dockedHeaderEl);
  const { isDark, toggleTheme } = useTheme();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFloatingMenuOpen, setIsFloatingMenuOpen] = useState(false);
  const [shouldPulseEntry, setShouldPulseEntry] = useState(false);

  const hasPulsedOnceRef = useRef(false);
  const mobileMenuContainerRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const floatingContainerRef = useRef<HTMLDivElement>(null);
  const floatingTriggerRef = useRef<HTMLButtonElement>(null);

  const rawFloating = isFloatingProp !== undefined ? isFloatingProp : isPastHero;
  const shouldShowFloating = rawFloating && !isFooterVisible && !isMobileInputFocused;

  const { handleBlurCapture: handleMobileMenuBlur } = useDismissableMenu({
    enabled: isMobileMenuOpen,
    containerRef: mobileMenuContainerRef,
    triggerRef: mobileTriggerRef,
    onClose: () => setIsMobileMenuOpen(false),
  });

  const { handleBlurCapture: handleFloatingMenuBlur } = useDismissableMenu({
    enabled: isFloatingMenuOpen,
    containerRef: floatingContainerRef,
    triggerRef: floatingTriggerRef,
    onClose: () => setIsFloatingMenuOpen(false),
  });

  useEffect(() => {
    onFloatingChange?.(rawFloating);
  }, [rawFloating, onFloatingChange]);

  useEffect(() => {
    if (rawFloating) {
      setIsMobileMenuOpen(false);
    }
  }, [rawFloating]);

  useEffect(() => {
    if (!shouldShowFloating) {
      setIsFloatingMenuOpen(false);
      setShouldPulseEntry(false);
      return;
    }

    if (!hasPulsedOnceRef.current) {
      hasPulsedOnceRef.current = true;
      setShouldPulseEntry(true);
    }
  }, [shouldShowFloating]);

  const handleNavLinkClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      event.preventDefault();
      scrollToSection(href, { focusTarget: true });
    }
    setIsMobileMenuOpen(false);
    setIsFloatingMenuOpen(false);
  };

  return (
    <>
      {isCompactViewport ? (
        <CompactHeader
          containerRef={mobileMenuContainerRef}
          notchRef={setDockedHeaderEl}
          triggerRef={mobileTriggerRef}
          isMenuOpen={isMobileMenuOpen}
          isHidden={rawFloating}
          offset={resolvedOffset}
          className={className}
          activeSectionId={activeSectionId}
          isDark={isDark}
          onToggleMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          onToggleTheme={toggleTheme}
          onNavigate={handleNavLinkClick}
          onBlurCapture={handleMobileMenuBlur}
        />
      ) : (
        <DesktopNav
          notchRef={setDockedHeaderEl}
          isHidden={rawFloating}
          offset={resolvedOffset}
          angle={angle}
          radiusBottom={radiusBottom}
          notchHeight={notchHeight}
          className={className}
          onNavigate={handleNavLinkClick}
        />
      )}

      <FloatingPillNav
        containerRef={floatingContainerRef}
        triggerRef={floatingTriggerRef}
        shouldShow={shouldShowFloating}
        isMenuOpen={isFloatingMenuOpen}
        shouldPulse={shouldPulseEntry}
        activeSectionLabel={activeSectionLabel}
        activeSectionId={activeSectionId}
        isDark={isDark}
        onToggleMenu={() => setIsFloatingMenuOpen((prev) => !prev)}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavLinkClick}
        onBlurCapture={handleFloatingMenuBlur}
        onPulseEnd={() => setShouldPulseEntry(false)}
      />
    </>
  );
}
