import { WHATSAPP_NUMBER } from "./data";

export const inputCls = "min-h-12 w-full rounded-xl border border-line bg-surface px-4";
export const labelCls = "mb-1.5 block font-semibold";
export const errCls = "mt-1 text-sm font-semibold text-[#A83226]";
export const validMobile = (v: string) => /^01[0125]\d{8}$/.test(v.trim());
export const arNum = (n: number) => n.toLocaleString("ar-EG");
export const whatsappLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
export const todayISO = () => new Date().toISOString().slice(0, 10);
