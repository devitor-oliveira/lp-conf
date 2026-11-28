import { ArrowUpRight, CalendarClock, Clock, Mail, ShoppingBag } from "lucide-react";
import { WhatsAppCtaButton } from "@/components/ui";
import {
  ATELIER_CONTACT_INFO,
  ORDER_OCCASION_OPTIONS,
  type OrderServiceTier,
} from "@/utils/orderData";
import styles from "./OrderDirectContact.module.scss";

export interface OrderDirectContactProps {
  readonly selectedTier: OrderServiceTier;
}

export function OrderDirectContact({ selectedTier }: OrderDirectContactProps) {
  const activeOption =
    ORDER_OCCASION_OPTIONS.find((opt) => opt.value === selectedTier) ?? ORDER_OCCASION_OPTIONS[0];

  return (
    <div className={styles.directColumn}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Atendimento Personalizado</p>
        <h2 id="order-title" className={styles.title}>
          Encomende Já
        </h2>
        <p className={styles.lead}>
          Do desejo imediato à mesa completa da sua celebração, conte para nós o que você planeja.
          Nossa equipe orienta sabores, quantidades e entrega climatizada.
        </p>
      </header>

      <div className={styles.directBlock}>
        <h3 className={styles.directHeading}>Prefere atendimento imediato?</h3>
        <p className={styles.directDescription}>
          Fale agora com o nosso atelier pelo WhatsApp para consultar as fornadas do dia ou alinhar
          dúvidas rápidas sobre {activeOption?.label.toLowerCase()}.
        </p>

        <div className={styles.directActions}>
          <WhatsAppCtaButton
            variant="primary"
            message={activeOption?.whatsappMessage}
            label="Chamar no WhatsApp"
            ariaLabel={`Chamar agora no WhatsApp sobre ${activeOption?.label} (abre em nova aba)`}
            className={styles.whatsappButton}
          />

          <a
            href={ATELIER_CONTACT_INFO.deliveryAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${ATELIER_CONTACT_INFO.deliveryAppLabel} (abre em nova aba)`}
            className={styles.deliveryAppLink}
          >
            <ShoppingBag size={16} aria-hidden="true" />
            <span>{ATELIER_CONTACT_INFO.deliveryAppLabel}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <ul className={styles.trustMetaList} aria-label="Informações de atendimento direto">
        <li className={styles.trustMetaItem}>
          <Clock size={16} className={styles.metaIcon} aria-hidden="true" />
          <span>Retorno de propostas em até 24h úteis</span>
        </li>
        <li className={styles.trustMetaItem}>
          <CalendarClock size={16} className={styles.metaIcon} aria-hidden="true" />
          <span>Atendimento e retiradas: {ATELIER_CONTACT_INFO.hoursLabel}</span>
        </li>
        <li className={styles.trustMetaItem}>
          <Mail size={16} className={styles.metaIcon} aria-hidden="true" />
          <a href={`mailto:${ATELIER_CONTACT_INFO.email}`} className={styles.emailLink}>
            {ATELIER_CONTACT_INFO.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
