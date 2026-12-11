import type { Metadata } from "next";
import MenuClient from "@/components/MenuClient";

export const metadata: Metadata = {
  title: "المنيو",
  description: "منيو المذاق الملكي: فينو وشامي، معجنات، بقسماط ومنين، كيك وحلويات، جاتوه وتورتة، وعسل ومكسرات — بأسعار وأوزان واضحة.",
};

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] py-10">
      <h1 className="font-display text-4xl text-deep dark:text-sand sm:text-5xl">منيو الفرن</h1>
      <p className="mt-2 max-w-2xl text-muted">كل الأصناف بتتخبز طازجة النهاردة. دوّر، فلتر حسب القسم، وضيف للسلة على طول.</p>
      <div className="mt-7">
        <MenuClient initialCat={cat ?? "all"} />
      </div>
    </section>
  );
}
