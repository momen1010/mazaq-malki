"use client";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

/** حقل نصي بأنماط النظام. */
export function Input({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`ad-input ${className}`.trim()} {...rest} />;
}

/** حقل رقمي لاتجاه LTR (موبايل، أسعار). */
export function NumberInput({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input inputMode="numeric" className={`ad-input ad-input--num ${className}`.trim()} {...rest} />;
}

export function Select({ className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return <select className={`ad-select ${className}`.trim()} {...rest}>{children}</select>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="ad-field">
      <span className="ad-label">{label}</span>
      {children}
      {hint ? <span className="ad-meta">{hint}</span> : null}
    </label>
  );
}
