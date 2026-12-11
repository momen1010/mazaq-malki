"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DELIVERY_FEE, SIZES } from "./data";
import { liveProduct } from "./catalog";
const byId = liveProduct;

export interface CartItem { key: string; id: string; size: string; extras: string[]; qty: number; unit: number }
export interface Order {
  number: string; status: number; createdAt: number; total: number;
  summary: string; name: string; fulfill: string; demo?: boolean;
  items?: CartItem[];
  /** التوصيل المجاني بمكافأة الأختام (إن وُجد) */
  freeDelivery?: "stamps";
}

export const STAMPS_GOAL = 5;

interface CartCtx {
  items: CartItem[]; count: number; subtotal: number;
  /** رسوم التوصيل الفعلية: صفر فقط عند وجود مكافأة أختام جاهزة، وإلا رسم مغاغة الثابت. */
  fee: number;
  open: boolean; setOpen: (o: boolean) => void;
  toast: string;
  add: (id: string, size?: string, extras?: string[], qty?: number) => void;
  addMany: (list: { id: string; size?: string; extras?: string[]; qty?: number }[]) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  saveOrder: (o: Order, opts?: { rewardUsed?: boolean }) => void;
  getOrder: (n: string) => Order | undefined;
  updateOrder: (n: string, status: number) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  stamps: number;
  rewardAvailable: boolean;
  lastOrder: Order | null;
  reorder: () => void;
}
const Ctx = createContext<CartCtx | null>(null);

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; }
  catch { return fallback; }
}

// الإضافات موقوفة حاليًا بقرار صاحب الموقع؛ الحقل باقٍ في البنية لإعادة تفعيلها لاحقًا لكل منتج.
function buildItem(id: string, size: string, _extras: string[], qty: number): CartItem | null {
  const p = liveProduct(id); if (!p) return null;
  const mult = p.perPiece ? 1 : (SIZES.find((s) => s.id === size)?.mult ?? 1);
  const unit = Math.round(p.price * mult);
  const key = `${id}|${size}|`;
  return { key, id, size, extras: [], qty: Math.max(p.minQty ?? 1, qty), unit };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [orders, setOrders] = useState<Record<string, Order>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [stamps, setStamps] = useState(0);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const hydratedRef = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // تنظيف السلات القديمة: حذف أي إضافات مسجلة وإعادة حساب السعر الأساسي ودمج المكرر
    const cleaned = new Map<string, CartItem>();
    for (const i of load<CartItem[]>("am-cart", []).filter((x) => byId(x.id))) {
      const rebuilt = buildItem(i.id, i.size, [], Math.max(byId(i.id)!.minQty ?? 1, i.qty));
      if (!rebuilt) continue;
      const prev = cleaned.get(rebuilt.key);
      cleaned.set(rebuilt.key, prev ? { ...prev, qty: prev.qty + rebuilt.qty } : rebuilt);
    }
    setItems([...cleaned.values()]);
    const savedOrders = load<Record<string, Order>>("am-orders", {});
    setOrders(savedOrders);
    setFavorites(load<string[]>("am-favorites", []).filter((id) => byId(id)));
    setStamps(Math.min(STAMPS_GOAL, Math.max(0, load<number>("am-stamps", 0) || 0)));
    const last = load<Order | null>("am-last-order", null);
    const lastItems = (last?.items?.filter((i) => byId(i.id)) ?? []).map((i) => ({ ...i, extras: [] }));
    setLastOrder(last && lastItems.length ? { ...last, items: lastItems } : null);
    hydratedRef.current = true;
  }, []);
  useEffect(() => { if (hydratedRef.current) localStorage.setItem("am-cart", JSON.stringify(items)); }, [items]);
  useEffect(() => { if (hydratedRef.current) localStorage.setItem("am-orders", JSON.stringify(orders)); }, [orders]);
  useEffect(() => { if (hydratedRef.current) localStorage.setItem("am-favorites", JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { if (hydratedRef.current) localStorage.setItem("am-stamps", JSON.stringify(stamps)); }, [stamps]);
  useEffect(() => { if (hydratedRef.current) localStorage.setItem("am-last-order", JSON.stringify(lastOrder)); }, [lastOrder]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const addMany = useCallback((list: { id: string; size?: string; extras?: string[]; qty?: number }[]) => {
    const built = list
      .map((l) => buildItem(l.id, l.size ?? "std", l.extras ?? [], l.qty ?? 1))
      .filter((x): x is CartItem => x !== null);
    if (!built.length) return;
    setItems((prev) => {
      const next = [...prev];
      for (const item of built) {
        const idx = next.findIndex((i) => i.key === item.key);
        if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + item.qty };
        else next.push(item);
      }
      return next;
    });
  }, []);

  const add = useCallback((id: string, size = "std", extras: string[] = [], qty = 1) => {
    const p = byId(id); if (!p) return;
    addMany([{ id, size, extras, qty }]);
    showToast(`اتضاف ${p.name} للسلة`);
  }, [addMany, showToast]);

  const rewardAvailable = stamps >= STAMPS_GOAL;

  const value = useMemo<CartCtx>(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.qty * i.unit, 0),
    fee: rewardAvailable ? 0 : DELIVERY_FEE,
    open, setOpen, toast, add, addMany,
    setQty: (key, qty) => setItems((prev) => prev.map((i) => {
      if (i.key !== key) return i;
      const min = byId(i.id)?.minQty ?? 1;
      return { ...i, qty: Math.max(min, qty) };
    })),
    remove: (key) => setItems((prev) => prev.filter((i) => i.key !== key)),
    clear: () => setItems([]),
    saveOrder: (o, opts = {}) => {
      setOrders((prev) => ({ ...prev, [o.number]: o }));
      // طلب الديمو للتجربة بس: مش طلب مكتمل، ومبيأثرش على الأختام ولا إعادة الطلب.
      if (o.demo) return;
      setLastOrder(o);
      // مكافأة الأختام بتتستهلك بس لو هي مصدر التوصيل المجاني فعلًا.
      setStamps((prev) => (opts.rewardUsed ? 0 : Math.min(STAMPS_GOAL, prev + 1)));
    },
    getOrder: (n) => orders[n.trim().toUpperCase()],
    updateOrder: (n, status) => setOrders((prev) => prev[n] ? { ...prev, [n]: { ...prev[n], status } } : prev),
    favorites,
    toggleFavorite: (id) => {
      setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
      const p = byId(id);
      if (p) showToast(favorites.includes(id) ? `اتشال ${p.name} من المفضلة` : `اتضاف ${p.name} للمفضلة ❤`);
    },
    stamps,
    rewardAvailable,
    lastOrder,
    reorder: () => {
      if (!lastOrder?.items?.length) return;
      addMany(lastOrder.items.map((i) => ({ id: i.id, size: i.size, extras: [], qty: i.qty })));
      showToast("اتضاف آخر طلب للسلة");
      setOpen(true);
    },
  }), [items, open, toast, add, addMany, orders, favorites, stamps, rewardAvailable, lastOrder, showToast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
