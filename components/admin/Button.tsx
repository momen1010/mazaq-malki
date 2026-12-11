"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "whatsapp";
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md"; block?: boolean; children: ReactNode };

/** زر واحد لكل الاستخدامات: primary / secondary / ghost / danger / whatsapp. */
export default function Button({ variant = "primary", size = "md", block, className = "", children, ...rest }: Props) {
  const cls = ["ad-btn", `ad-btn--${variant}`, size === "sm" ? "ad-btn--sm" : "", block ? "ad-btn--block" : "", className].filter(Boolean).join(" ");
  return <button className={cls} {...rest}>{children}</button>;
}

/** نفس الزر لكن كرابط (اتصال / واتساب). */
export function ButtonLink({ href, variant = "primary", block, children, external }: { href: string; variant?: ButtonVariant; block?: boolean; children: ReactNode; external?: boolean }) {
  const cls = ["ad-btn", `ad-btn--${variant}`, block ? "ad-btn--block" : ""].filter(Boolean).join(" ");
  return <a className={cls} href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a>;
}
