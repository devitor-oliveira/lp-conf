import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { memo, type ReactNode, useMemo, useRef } from "react";
import { BadgeActionButton, ResponsivePicture, WhatsAppCtaButton } from "@/components/ui";
import { useNotchedClipPath } from "@/hooks/useNotchedClipPath";
import { MENU_STAGE_IMAGE_SIZES } from "@/utils/constants";
import type { MenuItem } from "@/utils/mockdata";
import type { OrderSelectIntentDetail } from "@/utils/orderData";
import { MenuPriceBadge } from "../MenuPriceBadge/MenuPriceBadge";
import styles from "./MenuFeaturedStage.module.scss";

export interface MenuFeaturedStageProps {
  readonly item: MenuItem;
  readonly onOrderClick: (detail: OrderSelectIntentDetail) => void;
  readonly selectorRail?: ReactNode;
}

const CTA_NOTCH_INNER_RADIUS = 24; // metade da altura de WhatsAppCtaButton variant="notch" (--space-6 = 48px)
const PRICE_NOTCH_INNER_RADIUS = 24; // metade da altura mínima de MenuPriceBadge (--space-6 = 48px)
const NOTCH_PADDING = 12; // colarinho --space-1-5 entre os elementos e a foto

const transitionConfig = {
  duration: 0.35,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

export const MenuFeaturedStage = memo(function MenuFeaturedStage({
  item,
  onOrderClick,
  selectorRail,
}: MenuFeaturedStageProps) {
  const visualStageRef = useRef<HTMLDivElement>(null);
  const ctaNotchRef = useRef<HTMLDivElement>(null);
  const priceNotchRef = useRef<HTMLDivElement>(null);

  const notchConfigs = useMemo(
    () => [
      {
        placement: "top-right" as const,
        notchRef: ctaNotchRef,
        innerRadius: CTA_NOTCH_INNER_RADIUS,
        paddingOuter: NOTCH_PADDING,
      },
      {
        placement: "bottom-left" as const,
        notchRef: priceNotchRef,
        innerRadius: PRICE_NOTCH_INNER_RADIUS,
        paddingOuter: NOTCH_PADDING,
      },
    ],
    [],
  );

  useNotchedClipPath(visualStageRef, { notches: notchConfigs });

  return (
    <article className={styles.stageLayout} aria-label={`Destaque: ${item.name}`}>
      <div className={styles.visualStageFrame}>
        <div className={styles.visualStageShadow}>
          <div ref={visualStageRef} className={styles.visualStage}>
            <AnimatePresence initial={false}>
              <m.div
                key={`image-${item.id}`}
                className={styles.heroImageLayer}
                initial={{ opacity: 0, scale: 1.02, zIndex: 1 }}
                animate={{ opacity: 1, scale: 1, zIndex: 1 }}
                exit={{ opacity: 0.99, scale: 1, zIndex: 0 }}
                transition={{ ...transitionConfig, zIndex: { duration: 0 } }}
              >
                <ResponsivePicture
                  asset={item.image}
                  alt={item.alt}
                  sizes={MENU_STAGE_IMAGE_SIZES}
                  loading="lazy"
                  decoding="async"
                />
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        <div ref={ctaNotchRef} className={styles.ctaNotchWrapper}>
          <WhatsAppCtaButton
            variant="notch"
            message={item.whatsappPresetMessage}
            label="WhatsApp"
            confirmOnClick
            ariaLabel={`Pedir ${item.name} no WhatsApp (abre em nova aba)`}
            confirmingAriaLabel={`Abrindo WhatsApp para pedir ${item.name} (abre em nova aba)`}
            title={`Pedir ${item.name} no WhatsApp (abre em nova aba)`}
          />
        </div>

        <div ref={priceNotchRef} className={styles.priceNotchWrapper}>
          <MenuPriceBadge priceDisplay={item.priceDisplay} portionsInfo={item.portionsInfo} />
        </div>
      </div>

      {selectorRail && <div className={styles.railSlot}>{selectorRail}</div>}

      <AnimatePresence mode="wait">
        <m.div
          key={`editorial-${item.id}`}
          className={styles.editorialPanel}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={transitionConfig}
        >
          <div className={styles.headingGroup}>
            <p className={styles.subtitle}>• {item.subtitle}</p>
            <h3 className={styles.title}>{item.name}</h3>
          </div>

          <p className={styles.sensoryMetaLine}>{item.sensoryNotes.join("  •  ")}</p>

          <ul className={styles.featureList}>
            {item.features.map((feature) => (
              <li key={feature} className={styles.featureItem}>
                {feature}
              </li>
            ))}
          </ul>

          <div className={styles.editorialActions}>
            <BadgeActionButton
              tone="primary"
              className={styles.orderCtaOverride}
              onClick={() =>
                onOrderClick({
                  tier: item.targetServiceTier,
                  productName: item.name,
                })
              }
              ariaLabel={`Encomendar Seleção: ${item.name}`}
            >
              Encomendar Seleção
            </BadgeActionButton>
          </div>
        </m.div>
      </AnimatePresence>
    </article>
  );
});
