import type { Metadata } from "next";
import GiftBoxClient from "@/components/GiftBoxClient";

export const metadata: Metadata = {
  title: "علبة الهدية الملكية",
  description: "علب هدايا جاهزة بميزانيتك أو علبة تبنيها بنفسك من البقسماط والمنين والعسل والمكسرات والجاتوه.",
};

export default function Page() {
  return <GiftBoxClient />;
}
