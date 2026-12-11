import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 18, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconOverview = (p: IconProps) => (
  <Base {...p}><path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 8h6V4h-6z" /></Base>
);

export const IconOrders = (p: IconProps) => (
  <Base {...p}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></Base>
);

export const IconProducts = (p: IconProps) => (
  <Base {...p}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></Base>
);

export const IconSettings = (p: IconProps) => (
  <Base {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></Base>
);

export const IconSearch = (p: IconProps) => (
  <Base {...p}><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.2-4.2" /></Base>
);

export const IconClose = (p: IconProps) => (
  <Base {...p}><path d="M6 6l12 12M18 6L6 18" /></Base>
);

export const IconChevronDown = (p: IconProps) => (
  <Base {...p}><path d="M6 9l6 6 6-6" /></Base>
);

export const IconArrowUp = (p: IconProps) => (
  <Base {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Base>
);

export const IconArrowDown = (p: IconProps) => (
  <Base {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Base>
);

export const IconPhone = (p: IconProps) => (
  <Base {...p}><path d="M6 3h3l2 5-2.5 1.5a12 12 0 006 6L16 13l5 2v3a2 2 0 01-2.2 2A17 17 0 014 5.2A2 2 0 016 3z" /></Base>
);

export const IconRefresh = (p: IconProps) => (
  <Base {...p}><path d="M20 11a8 8 0 10-2.3 5.7" /><path d="M20 5v6h-6" /></Base>
);

export const IconCheck = (p: IconProps) => (
  <Base {...p}><path d="M5 12.5l4.5 4.5L19 7" /></Base>
);
