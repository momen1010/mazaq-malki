"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { CATS, PRODUCTS, type Category, type Product } from "./data";
import { db } from "./firebase";

/** تعديلات صاحب الفرع من لوحة التحكم، محفوظة في Firestore. */
export interface CatalogRow {
  name?: string;
  desc?: string;
  price?: number;
  cat?: string;
  weight?: string;
  tag?: string;
  img?: string;
  available?: boolean;
  minQty?: number;
  perPiece?: boolean;
  sort?: number;
}

/** آخر نسخة حية من المنيو، عشان السلة تحسب بسعر الموقع الحالي. */
let liveProducts: Product[] = PRODUCTS;
const liveById = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));

export function liveProduct(id: string): Product | undefined {
  return liveById.get(id) ?? PRODUCTS.find((p) => p.id === id);
}
export function currentProducts(): Product[] {
  return liveProducts;
}

function merge(rows: Record<string, CatalogRow>): Product[] {
  const merged = PRODUCTS.map((p) => {
    const r = rows[p.id];
    if (!r) return p;
    const next: Product = { ...p };
    if (typeof r.name === "string" && r.name.trim()) next.name = r.name;
    if (typeof r.desc === "string" && r.desc.trim()) next.desc = r.desc;
    if (typeof r.price === "number" && Number.isFinite(r.price) && r.price >= 0) next.price = r.price;
    if (typeof r.weight === "string" && r.weight.trim()) next.weight = r.weight;
    if (typeof r.tag === "string") next.tag = r.tag;
    if (typeof r.img === "string" && r.img.trim()) next.img = r.img;
    if (typeof r.minQty === "number" && r.minQty > 0) next.minQty = Math.round(r.minQty);
    if (typeof r.perPiece === "boolean") next.perPiece = r.perPiece;
    return next;
  });
  return merged;
}

function mergeCats(rows: Record<string, Partial<Category>>): Category[] {
  return CATS.map((c) => {
    const r = rows[c.id];
    if (!r) return c;
    return { ...c, name: r.name?.trim() || c.name, desc: r.desc?.trim() || c.desc, img: r.img?.trim() || c.img };
  });
}

interface CatalogCtx {
  products: Product[];
  cats: Category[];
  byId: (id: string) => Product | undefined;
  soldOut: (id: string) => boolean;
  live: boolean;
}

const Ctx = createContext<CatalogCtx | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<Record<string, CatalogRow>>({});
  const [catRows, setCatRows] = useState<Record<string, Partial<Category>>>({});
  const [live, setLive] = useState(false);

  useEffect(() => {
    let stopProducts = () => {};
    let stopCats = () => {};
    try {
      stopProducts = onSnapshot(
        collection(db, "products"),
        (snap) => {
          const out: Record<string, CatalogRow> = {};
          snap.docs.forEach((d) => { out[d.id] = d.data() as CatalogRow; });
          setRows(out);
          setLive(true);
        },
        () => {},
      );
      stopCats = onSnapshot(
        collection(db, "categories"),
        (snap) => {
          const out: Record<string, Partial<Category>> = {};
          snap.docs.forEach((d) => { out[d.id] = d.data() as Partial<Category>; });
          setCatRows(out);
        },
        () => {},
      );
    } catch {
      /* من غير نت: الموقع بيكمل بالبيانات المدمجة */
    }
    return () => { stopProducts(); stopCats(); };
  }, []);

  const products = useMemo(() => {
    const merged = merge(rows);
    liveProducts = merged;
    liveById.clear();
    merged.forEach((p) => liveById.set(p.id, p));
    return merged;
  }, [rows]);

  const cats = useMemo(() => mergeCats(catRows), [catRows]);

  const value = useMemo<CatalogCtx>(() => ({
    products,
    cats,
    byId: (id: string) => products.find((p) => p.id === id),
    soldOut: (id: string) => rows[id]?.available === false,
    live,
  }), [products, cats, rows, live]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog(): CatalogCtx {
  const ctx = useContext(Ctx);
  if (ctx) return ctx;
  return {
    products: PRODUCTS,
    cats: CATS,
    byId: (id: string) => PRODUCTS.find((p) => p.id === id),
    soldOut: () => false,
    live: false,
  };
}
