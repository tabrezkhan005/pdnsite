import Link from "next/link";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-pdn-vermilion text-white hover:bg-pdn-vermilion-deep border-transparent",
  secondary:
    "bg-transparent text-pdn-vermilion border-pdn-vermilion hover:bg-pdn-vermilion/5",
  ghost: "bg-transparent text-pdn-ink border-transparent hover:bg-pdn-sandal",
  inverse:
    "bg-pdn-footer-fg text-pdn-footer border-transparent hover:bg-pdn-sandal",
} as const;

const sizes = {
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-7 py-3 text-base",
} as const;

type Common = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
  children: React.ReactNode;
};

type AsButton = Common &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type AsLink = Common & { href: string; external?: boolean };

export function PublicButton({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: AsButton | AsLink) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-sm border font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdn-focus disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );

  if ("href" in props && props.href) {
    const { href, external, ...rest } = props as AsLink;
    if (external) {
      return (
        <a
          href={href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
          {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as AsButton;
  return (
    <button type={buttonProps.type ?? "button"} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
