import { ChevronUp, Menu, Moon, Sun, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  type FocusEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { BrandMark } from "@/components/BrandMark";
import { NotchContainer } from "@/components/Notch";
import { NAV_SECTIONS, useActiveSection, useTheme } from "@/hooks";
import { readRootCssLengthPx } from "@/utils/notch";
import { scrollToSection } from "@/utils/scrollToSection";
import styles from "./Header.module.scss";

const DEFAULT_STAGE_MARGIN_PX = 8; // Fallback para --layout-stage-margin (0.5rem)
const HEADER_NOTCH_ANGLE = 60;
const HEADER_NOTCH_HEIGHT = 48;
const HEADER_RADIUS_BOTTOM = 36;
const HEADER_LEFT_FILLET = 32; // Equivalente ao token --radius-max (2rem) da Hero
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

  const [dockedHeaderEl, setDockedHeaderEl] = useState<HTMLElement | null>(
    null,
  );
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
  });

  const {
    activeSectionId,
    activeSectionLabel,
    isPastHero,
    isFooterVisible,
    isMobileInputFocused,
  } = useActiveSection(dockedHeaderEl);
  const { isDark, toggleTheme } = useTheme();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFloatingMenuOpen, setIsFloatingMenuOpen] = useState(false);
  const [shouldPulseEntry, setShouldPulseEntry] = useState(false);

  const hasPulsedOnceRef = useRef(false);
  const mobileMenuContainerRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const floatingContainerRef = useRef<HTMLDivElement>(null);
  const floatingTriggerRef = useRef<HTMLButtonElement>(null);

  const rawFloating =
    isFloatingProp !== undefined ? isFloatingProp : isPastHero;
  const shouldShowFloating =
    rawFloating && !isFooterVisible && !isMobileInputFocused;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(COMPACT_MEDIA_QUERY);
    const update = () => setIsCompactViewport(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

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

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        mobileMenuContainerRef.current &&
        event.target instanceof Node &&
        !mobileMenuContainerRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isFloatingMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        floatingContainerRef.current &&
        event.target instanceof Node &&
        !floatingContainerRef.current.contains(event.target)
      ) {
        setIsFloatingMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFloatingMenuOpen(false);
        floatingTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFloatingMenuOpen]);

  const handleNavLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (href.startsWith("#")) {
      event.preventDefault();
      scrollToSection(href, { focusTarget: true });
    }
    setIsMobileMenuOpen(false);
    setIsFloatingMenuOpen(false);
  };

  const handleMobileContainerBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (
      event.relatedTarget instanceof Node &&
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setIsMobileMenuOpen(false);
    }
  };

  const handleFloatingContainerBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (
      event.relatedTarget instanceof Node &&
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setIsFloatingMenuOpen(false);
    }
  };

  const composedDockedClassName = [
    styles.header,
    isCompactViewport ? styles.compactHeader : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const floatingContainerClassName = [
    styles.floatingContainer,
    shouldPulseEntry ? styles.entryPulse : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {isCompactViewport ? (
        <div
          ref={mobileMenuContainerRef}
          className={styles.compactHeaderAnchor}
          onBlurCapture={handleMobileContainerBlur}
        >
          <NotchContainer
            ref={setDockedHeaderEl}
            as="header"
            placement="top-left"
            variant="classic"
            concentric={{
              innerRadius: 22,
              paddingOuter: 8,
              paddingInner: resolvedOffset,
            }}
            offsetX={resolvedOffset}
            offsetY={resolvedOffset}
            className={composedDockedClassName}
            aria-hidden={rawFloating || undefined}
            inert={rawFloating || undefined}
          >
            <button
              ref={mobileTriggerRef}
              type="button"
              className={styles.mobileMenuTrigger}
              aria-expanded={isMobileMenuOpen}
              aria-controls={isMobileMenuOpen ? "hero-mobile-menu" : undefined}
              aria-label={
                isMobileMenuOpen
                  ? "Fechar menu de navegação"
                  : "Abrir menu de navegação"
              }
              tabIndex={rawFloating ? -1 : undefined}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? (
                <X size={20} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Menu size={20} strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </NotchContainer>

          <AnimatePresence>
            {isMobileMenuOpen && !rawFloating && (
              <motion.div
                id="hero-mobile-menu"
                className={styles.mobilePopover}
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <nav
                  aria-label="Navegação principal"
                  className={styles.popoverNav}
                >
                  {NAV_SECTIONS.map((link) => {
                    const isCurrent = activeSectionId === link.id;
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        aria-current={isCurrent ? "location" : undefined}
                        className={
                          isCurrent
                            ? styles.popoverLinkActive
                            : styles.popoverLink
                        }
                        onClick={(event) =>
                          handleNavLinkClick(event, link.href)
                        }
                      >
                        {link.label}
                      </a>
                    );
                  })}
                </nav>

                <div className={styles.popoverDivider} aria-hidden="true" />

                <button
                  type="button"
                  role="switch"
                  aria-checked={isDark}
                  className={styles.popoverThemeButton}
                  onClick={toggleTheme}
                >
                  {isDark ? (
                    <Sun size={16} strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <Moon size={16} strokeWidth={2.2} aria-hidden="true" />
                  )}
                  <span>{isDark ? "Tema Claro" : "Tema Escuro"}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <NotchContainer
          ref={setDockedHeaderEl}
          as="header"
          placement="top-left"
          variant="smooth"
          angle={angle}
          radius={radiusBottom}
          smoothHeight={notchHeight}
          filletSize={HEADER_LEFT_FILLET}
          offsetX={resolvedOffset}
          offsetY={resolvedOffset}
          className={composedDockedClassName}
          aria-hidden={rawFloating || undefined}
          inert={rawFloating || undefined}
        >
          <div className={styles.desktopNavShell}>
            <BrandMark
              variant="inline"
              tabIndex={rawFloating ? -1 : undefined}
            />
            <nav aria-label="Navegação principal">
              {NAV_SECTIONS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  tabIndex={rawFloating ? -1 : undefined}
                  onClick={(event) => handleNavLinkClick(event, link.href)}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </NotchContainer>
      )}

      <AnimatePresence>
        {shouldShowFloating && (
          <motion.div
            ref={floatingContainerRef}
            key="floating-pill-nav"
            className={floatingContainerClassName}
            onBlurCapture={handleFloatingContainerBlur}
            initial={{ y: 24, opacity: 0, scale: 0.94 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
          >
            <button
              ref={floatingTriggerRef}
              type="button"
              className={styles.floatingPillTrigger}
              aria-expanded={isFloatingMenuOpen}
              aria-controls={
                isFloatingMenuOpen ? "floating-section-menu" : undefined
              }
              aria-label={`Seção atual: ${activeSectionLabel}. ${
                isFloatingMenuOpen ? "Fechar" : "Abrir"
              } menu de navegação`}
              onAnimationEnd={() => setShouldPulseEntry(false)}
              onClick={() => setIsFloatingMenuOpen((prev) => !prev)}
            >
              {isFloatingMenuOpen ? (
                <X size={17} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Menu size={17} strokeWidth={2.2} aria-hidden="true" />
              )}
              <span className={styles.floatingPillLabel}>
                {activeSectionLabel}
              </span>
              <ChevronUp
                size={16}
                strokeWidth={2.2}
                className={`${styles.floatingChevron} ${
                  isFloatingMenuOpen ? styles.floatingChevronOpen : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {isFloatingMenuOpen && (
                <motion.div
                  id="floating-section-menu"
                  className={styles.floatingPopover}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <nav
                    aria-label="Navegação rápida entre seções"
                    className={styles.popoverNav}
                  >
                    {NAV_SECTIONS.map((link) => {
                      const isCurrent = activeSectionId === link.id;
                      return (
                        <a
                          key={link.href}
                          href={link.href}
                          aria-current={isCurrent ? "location" : undefined}
                          className={
                            isCurrent
                              ? styles.popoverLinkActive
                              : styles.popoverLink
                          }
                          onClick={(event) =>
                            handleNavLinkClick(event, link.href)
                          }
                        >
                          {link.label}
                        </a>
                      );
                    })}
                  </nav>

                  <div className={styles.popoverDivider} aria-hidden="true" />

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isDark}
                    className={styles.popoverThemeButton}
                    onClick={toggleTheme}
                  >
                    {isDark ? (
                      <Sun size={16} strokeWidth={2.2} aria-hidden="true" />
                    ) : (
                      <Moon size={16} strokeWidth={2.2} aria-hidden="true" />
                    )}
                    <span>{isDark ? "Tema Claro" : "Tema Escuro"}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
