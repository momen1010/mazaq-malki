import type { Metadata } from "next";
import OccasionsClient from "@/components/OccasionsClient";

export const metadata: Metadata = {
  title: "حجز المناسبات",
  description: "باقات أعياد ميلاد وسبوع وأفراح وحجز تورتة بتاريخ مناسبتك في مغاغة.",
};

export default function Page() {
  return <OccasionsClient />;
}
