import { ArrowRight, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { MouseEventHandler, ReactNode, Ref } from "react";
import styles from "./BadgeActionButton.module.scss";

export type BadgeActionButtonTone = "inverted" | "primary";

interface BadgeActionButtonBaseProps {
  readonly children: ReactNode;
  readonly tone?: BadgeActionButtonTone;
  readonly icon?: LucideIcon;
  readonly iconSize?: number;
  readonly className?: string;
  readonly badgeClassName?: string;
  readonly ariaLabel?: string;
}

type BadgeActionButtonAsButton = BadgeActionButtonBaseProps & {
  readonly href?: undefined;
  readonly type?: "button" | "submit" | "reset";
  readonly disabled?: boolean;
  readonly onClick?: MouseEventHandler<HTMLButtonElement>;
  readonly ref?: Ref<HTMLButtonElement>;
};

type BadgeActionButtonAsLink = BadgeActionButtonBaseProps & {
  readonly href: string;
  readonly target?: string;
  readonly rel?: string;
  readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
  readonly ref?: Ref<HTMLAnchorElement>;
};

export type BadgeActionButtonProps = BadgeActionButtonAsButton | BadgeActionButtonAsLink;

const buttonVariants = {
  rest: { scale: 1 },
  hover: {},
  tap: { scale: 0.97 },
};

const badgeVariants = {
  rest: { x: 0, scale: 1 },
  hover: { x: 3 },
  tap: { scale: 0.95 },
};

const springTransition = {
  type: "spring" as const,
  stiffness: 450,
  damping: 28,
};

/**
 * Botão ou link em formato pílula com badge circular de ícone animado.
 * Célula Atomic Design de base compartilhada entre seções (ex.: O Atelier e Cardápio).
 */
export function BadgeActionButton(props: BadgeActionButtonProps) {
  const {
    children,
    tone = "inverted",
    icon: Icon = ArrowRight,
    iconSize = 15,
    className,
    badgeClassName,
    ariaLabel,
  } = props;

  const rootClasses = [styles.root, styles[tone], className].filter(Boolean).join(" ");
  const badgeClasses = [styles.badge, badgeClassName].filter(Boolean).join(" ");

  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <motion.span
        className={badgeClasses}
        aria-hidden="true"
        variants={badgeVariants}
        transition={springTransition}
      >
        <Icon size={iconSize} strokeWidth={2.2} />
      </motion.span>
    </>
  );

  if (props.href !== undefined) {
    const { href, target, rel, onClick, ref } = props;
    return (
      <motion.a
        ref={ref}
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        className={rootClasses}
        aria-label={ariaLabel}
        variants={buttonVariants}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        transition={springTransition}
      >
        {content}
      </motion.a>
    );
  }

  const { type = "button", disabled, onClick, ref } = props;
  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={rootClasses}
      aria-label={ariaLabel}
      variants={buttonVariants}
      initial="rest"
      whileHover={disabled ? undefined : "hover"}
      whileTap={disabled ? undefined : "tap"}
      transition={springTransition}
    >
      {content}
    </motion.button>
  );
}
