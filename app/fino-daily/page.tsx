import type { Metadata } from "next";
import FinoDailyClient from "@/components/FinoDailyClient";

export const metadata: Metadata = {
  title: "طلب الفينو اليومي",
  description: "اشتراك فينو طازج بالسمسم يوصلك في مغاغة كل يوم في معادك، بـ٢ جنيه للقطعة وأقل طلب ٥ قطع.",
};

export default function Page() {
  return <FinoDailyClient />;
}
