import type { Metadata } from "next";
import FinoDailyClient from "@/components/FinoDailyClient";

export const metadata: Metadata = {
  title: "اشتراك الفينو اليومي الاختياري",
  description: "اشتراك اختياري في فينو طازج بالسمسم يوصلك في مغاغة كل يوم في معادك، بـ٢ جنيه للقطعة وأقل طلب ٥ قطع.",
};

export default function Page() {
  return <FinoDailyClient />;
}
