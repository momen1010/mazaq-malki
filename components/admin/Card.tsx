"use client";
import type { ReactNode } from "react";

export default function Card({ children, flush, className = "" }: { children: ReactNode; flush?: boolean; className?: string }) {
  return <div className={`ad-card ${flush ? "ad-card--flush" : ""} ${className}`.trim()}>{children}</div>;
}
