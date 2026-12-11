"use client";
import { useEffect, type ReactNode } from "react";
import Button from "./Button";

/** شيت من تحت على الموبايل ومودال في الشاشات الكبيرة. */
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="ad-scrim" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="ad-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ad-head" style={{ marginBottom: "8px" }}>
          <h2 className="ad-h2">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="إغلاق">إغلاق</Button>
        </div>
        {children}
      </div>
    </div>
  );
}
