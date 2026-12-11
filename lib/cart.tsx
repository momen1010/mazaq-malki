"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { byId, DELIVERY_FEE, EXTRAS, SIZES } from "./data";

export interface CartItem { key: string; id: string; size: string; extras: string[]; qty: number; unit: number }
export interface Order {
  number: string; status: number; createdAt: number; total: number;
  summary: string; name: string; fulfill: string; demo?: boolean;
}

interface CartCtx {
  items: CartItem[]; count: number; subtotal: number;
  fee: number;
  open: boolean; setOpen: (o: boolean) => void;
  toast: string;
  add: (id: string, size?: string, extras?: string[], qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  saveOrder: (o: Order) => void;
  getOrder: (n: string) => Order | undefined;
  updateOrder: (n: string, status: number) => void;
}
const Ctx = createContext<CartCtx | null>(null);

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; }
  catch { return fallback; }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [orders, setOrders] = useState<Record<string, Order>>({});
  const hydrated = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // تنظيف سلة محفوظة قديمة: حذف أصناف لم تعد موجودة وفرض أقل كمية (الفينو ٥)
    setItems(load<CartItem[]>("am-cart", []).filter((i) => byId(i.id)).map((i) => {
      const prod = byId(i.id)!;
      return { ...i, qty: Math.max(prod.minQty ?? 1, i.qty), unit: prod.perPiece ? prod.price + i.extras.reduce((sum, e) => sum + (EXTRAS.find((x) => x.id === e)?.price ?? 0), 0) : i.unit };
    }));
    setOrders(load("am-orders", {}));
    hydrated.current = true;
  }, []);
  useEffect(() => { if (hydrated.current) localStorage.setItem("am-cart", JSON.stringify(items)); }, [items]);
  useEffect(() => { if (hydrated.current) localStorage.setItem("am-orders", JSON.stringify(orders)); }, [orders]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const add = useCallback((id: string, size = "std", extras: string[] = [], qty = 1) => {
    const p = byId(id); if (!p) return;
    const mult = p.perPiece ? 1 : (SIZES.find((s) => s.id === size)?.mult ?? 1);
    qty = Math.max(p.minQty ?? 1, qty);
    const extrasTotal = extras.reduce((sum, e) => sum + (EXTRAS.find((x) => x.id === e)?.price ?? 0), 0);
    const unit = Math.round(p.price * mult) + extrasTotal;
    const key = `${id}|${size}|${[...extras].sort().join(",")}`;
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { key, id, size, extras, qty, unit }];
    });
    showToast(`اتضاف ${p.name} للسلة`);
  }, [showToast]);

  const value = useMemo<CartCtx>(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.qty * i.unit, 0),
    fee: DELIVERY_FEE,
    open, setOpen, toast, add,
    setQty: (key, qty) => setItems((prev) => prev.map((i) => {
      if (i.key !== key) return i;
      const min = byId(i.id)?.minQty ?? 1;
      return { ...i, qty: Math.max(min, qty) };
    })),
    remove: (key) => setItems((prev) => prev.filter((i) => i.key !== key)),
    clear: () => setItems([]),
    saveOrder: (o) => setOrders((prev) => ({ ...prev, [o.number]: o })),
    getOrder: (n) => orders[n.trim().toUpperCase()],
    updateOrder: (n, status) => setOrders((prev) => prev[n] ? { ...prev, [n]: { ...prev[n], status } } : prev),
  }), [items, open, toast, add, orders]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
