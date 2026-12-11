"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";
import { useCatalog } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

type Sort = "popular" | "price-asc" | "price-desc" | "name";

export default function MenuClient() {
  const initialCat = useSearchParams().get("cat") ?? "all";
  const { favorites } = useCart();
  const { products, cats } = useCatalog();
  const [cat, setCat] = useState(initialCat === "fav" || cats.some((c) => c.id === initialCat) ? initialCat : "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("popular");

  const results = useMemo(() => {
    const q = query.trim();
    const filtered = products.filter((p) =>
      (cat === "all" || (cat === "fav" ? favorites.includes(p.id) : p.cat === cat)) &&
      (!q || p.name.includes(q) || p.desc.includes(q) || p.ing.includes(q)));
    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "ar"));
    else sorted.sort((a, b) => Number(b.best ?? false) - Number(a.best ?? false));
    return sorted;
  }, [cat, query, sort, favorites, products]);

  const chip = (active: boolean) =>
    `min-h-11 whitespace-nowrap rounded-full border px-4 font-semibold transition ${active ? "border-deep bg-deep text-[#FFF3D6]" : "border-line bg-surface hover:border-terra"}`;

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="menu-search" className="sr-only">ابحث في المنيو</label>
          <input id="menu-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="دوّر على صنف… كنافة، فينو، جاتوه، منين"
            className="min-h-12 w-full rounded-full border border-line bg-surface px-5" />
        </div>
        <div>
          <label htmlFor="menu-sort" className="sr-only">ترتيب الأصناف</label>
          <select id="menu-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}
            className="min-h-12 w-full rounded-full border border-line bg-surface px-4 sm:w-auto">
            <option value="popular">الأكثر شعبية</option>
            <option value="price-asc">السعر: من الأقل</option>
            <option value="price-desc">السعر: من الأعلى</option>
            <option value="name">الاسم أ–ي</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="تصفية حسب القسم">
        <button type="button" className={chip(cat === "all")} aria-pressed={cat === "all"} onClick={() => setCat("all")}>الكل</button>
        <button type="button" className={chip(cat === "fav")} aria-pressed={cat === "fav"} onClick={() => setCat("fav")}>❤ المفضلة{favorites.length ? ` (${favorites.length.toLocaleString("ar-EG")})` : ""}</button>
        {cats.map((c) => (
          <button key={c.id} type="button" className={chip(cat === c.id)} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>
        ))}
      </div>

      <p className="mt-3 text-sm text-muted" aria-live="polite">
        {results.length > 0 ? `عرض ${results.length.toLocaleString("ar-EG")} صنف` : "مفيش أصناف مطابقة"}
      </p>

      {results.length === 0 ? (
        <div className="rounded-[18px] border border-line bg-surface px-6 py-14 text-center">
          <p className="font-display text-2xl">ملقيناش الصنف ده</p>
          <p className="mt-2 text-muted">جرّب كلمة تانية أو شوف المنيو كله. ولو بتدوّر على المفضلة، دوس القلب على أي صنف يعجبك.</p>
          <button type="button" onClick={() => { setQuery(""); setCat("all"); }}
            className="mt-5 min-h-11 rounded-full bg-deep px-6 font-bold text-[#FFF3D6]">عرض كل الأصناف</button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
