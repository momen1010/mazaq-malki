import type { Metadata } from "next";
import CakeDesignerClient from "@/components/CakeDesignerClient";

export const metadata: Metadata = {
  title: "صمّم تورتتك",
  description: "صمّم تورتة مناسبتك بالحجم والنكهة والحشو والكتابة، وشوف شكلها وسعرها التقديري قبل الطلب.",
};

export default function Page() {
  return <CakeDesignerClient />;
}
