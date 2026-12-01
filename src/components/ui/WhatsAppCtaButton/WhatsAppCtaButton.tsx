import { ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { type Ref, useEffect, useRef, useState } from "react";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_PHONE } from "@/utils/whatsapp";
import styles from "./WhatsAppCtaButton.module.scss";

export type WhatsAppCtaVariant = "hero" | "primary" | "notch" | "brand";

export interface WhatsAppCtaButtonProps {
  readonly variant: WhatsAppCtaVariant;
  readonly label: string;
  readonly phone?: string;
  readonly message?: string;
  readonly href?: string;
  readonly ariaLabel?: string;
  readonly ariaContext?: string;
  readonly title?: string;
  readonly confirmOnClick?: boolean;
  readonly confirmDurationMs?: number;
  readonly confirmingAriaLabel?: string;
  readonly className?: string;
  readonly ref?: Ref<HTMLAnchorElement>;
}

const DEFAULT_CONFIRM_DURATION_MS = 2200;
const NEW_TAB_SUFFIX = "(abre em nova aba)";

/**
 * Botão CTA externo para WhatsApp com variantes visuais tipadas para Hero,
 * Encomende Já, Entalhe do Cardápio e atalho de confirmação de formulário.
 */
export function WhatsAppCtaButton({
  variant,
  label,
  phone,
  message,
  href,
  ariaLabel,
  ariaContext,
  title,
  confirmOnClick = false,
  confirmDurationMs = DEFAULT_CONFIRM_DURATION_MS,
  confirmingAriaLabel,
  className,
  ref,
}: WhatsAppCtaButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    setIsConfirming(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setIsConfirming(false);
      timeoutRef.current = null;
    }, confirmDurationMs);
  };

  const resolvedHref = href ?? buildWhatsAppUrl(phone ?? DEFAULT_WHATSAPP_PHONE, message);
  const defaultAriaLabel =
    ariaLabel ??
    (ariaContext ? `${label} ${ariaContext} ${NEW_TAB_SUFFIX}` : `${label} ${NEW_TAB_SUFFIX}`);
  const resolvedAriaLabel =
    isConfirming && confirmingAriaLabel ? confirmingAriaLabel : defaultAriaLabel;
  const classes = [styles.root, styles[variant], className].filter(Boolean).join(" ");

  return (
    <a
      ref={ref}
      href={resolvedHref}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
      data-confirming={isConfirming ? "true" : undefined}
      aria-label={resolvedAriaLabel}
      title={title}
      onClick={confirmOnClick ? handleClick : undefined}
    >
      {(variant === "hero" || variant === "brand") && (
        <MessageCircle
          className={variant === "hero" ? styles.leadingIcon : undefined}
          size={18}
          strokeWidth={variant === "hero" ? 2.2 : 2}
          aria-hidden="true"
        />
      )}

      <span className={styles.label}>{label}</span>

      {(variant === "primary" || variant === "brand") && (
        <ArrowUpRight className={styles.trailingIcon} size={18} aria-hidden="true" />
      )}

      {variant === "notch" &&
        (isConfirming ? (
          <Check size={16} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
        ))}
    </a>
  );
}
