"use client";
import { STATUS_LABEL, normalizeStatus, type OrderStatus } from "@/lib/admin";

export default function StatusChip({ status }: { status: string | OrderStatus }) {
  const s = normalizeStatus(status);
  return <span className={`ad-chip ad-chip--${s}`}>{STATUS_LABEL[s]}</span>;
}
