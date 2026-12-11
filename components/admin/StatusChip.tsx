import { STATUS_LABEL } from "@/lib/admin";

const CLS: Record<string, string> = {
  new: "adm-chip--new",
  preparing: "adm-chip--preparing",
  out: "adm-chip--out",
  done: "adm-chip--done",
  cancelled: "adm-chip--cancelled",
};

export default function StatusChip({ status }: { status: string }) {
  const key = CLS[status] ? status : "new";
  const label = status === "cancelled" ? "ملغي" : STATUS_LABEL[key as keyof typeof STATUS_LABEL] ?? status;
  return <span className={`adm-chip ${CLS[key]}`}>{label}</span>;
}
