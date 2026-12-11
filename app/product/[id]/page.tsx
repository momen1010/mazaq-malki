import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductClient from "@/components/ProductClient";
import { byId, catName, money, PRODUCTS } from "@/lib/data";
import { asset } from "@/lib/asset";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = byId(id);
  if (!p) return { title: "صنف غير موجود" };
  return {
    title: p.name,
    description: `${p.desc} ${p.weight} بسعر ${money(p.price)} من المذاق الملكي.`,
    openGraph: { title: `${p.name} | المذاق الملكي`, description: p.desc, images: [{ url: p.img, alt: p.name }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = byId(id);
  if (!p) notFound();
  const related = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 3);
  const gallery = [p.img, ...PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 2).map((x) => x.img)];

  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] py-8">
      <nav aria-label="مسار التنقل" className="text-sm text-muted">
        <Link href="/" className="underline-offset-4 hover:underline">الرئيسية</Link> ←{" "}
        <Link href={`/menu?cat=${p.cat}`} className="underline-offset-4 hover:underline">{catName(p.cat)}</Link> ←{" "}
        <span aria-current="page" className="font-semibold text-ink">{p.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div>
          <div className="relative">
            <Image src={asset(p.img)} alt={p.name} width={1000} height={750} priority
              sizes="(max-width: 768px) 100vw, 560px" className="aspect-[4/3] w-full rounded-[24px] object-cover" />
            {p.tag && <span className="absolute start-3 top-3 rounded-full bg-deep px-3 py-1 text-sm font-bold text-[#FFF3D6]">{p.tag}</span>}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3" aria-label="صور إضافية من نفس القسم">
            {gallery.map((src, i) => (
              <Image key={src + i} src={asset(src)} alt={i === 0 ? p.name : `من قسم ${catName(p.cat)}`} width={400} height={300}
                sizes="(max-width: 768px) 33vw, 180px" className="aspect-[4/3] w-full rounded-2xl object-cover" />
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold text-terra">{catName(p.cat)}</p>
          <h1 className="font-display mt-1 text-4xl leading-tight text-deep dark:text-sand sm:text-5xl">{p.name}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{p.desc}</p>
          <p className="mt-4 text-3xl font-bold text-deep dark:text-sand">{money(p.price)}</p>

          <dl className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <dt className="text-sm text-muted">الوزن</dt><dd className="mt-1 font-bold">{p.weight}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <dt className="text-sm text-muted">السعرات</dt><dd className="mt-1 font-bold">{p.cal.toLocaleString("ar-EG")} سعرة</dd>
            </div>
            <div className="col-span-2 rounded-2xl border border-line bg-surface p-4">
              <dt className="text-sm text-muted">المكونات</dt><dd className="mt-1 font-semibold leading-7">{p.ing}</dd>
            </div>
          </dl>

          <ProductClient product={p} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-title">
          <h2 id="related-title" className="font-display mb-5 text-3xl text-deep dark:text-sand">من نفس القسم</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {related.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
    </section>
  );
}
