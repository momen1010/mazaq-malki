"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { money } from "@/lib/data";
import { useCart } from "@/lib/cart";

/** شريط سلة ثابت أسفل شاشة الهاتف: يظهر فقط عند وجود أصناف، ويختفي في إتمام الطلب وعند فتح الدرج. */
export default function MobileCartBar() {
  const pathname = usePathname();
  const { items, count, subtotal, open, setOpen } = useCart();
  if (items.length === 0 || open || pathname.startsWith("/checkout") || pathname.startsWith("/admin")) return null;
  return (
    <>
      {/* مساحة في آخر الصفحة حتى لا يغطي الشريط المحتوى أو الفوتر */}
      <div aria-hidden="true" className="h-28 lg:hidden" />
      <div className="cart-bar-in fixed inset-x-3 bottom-3 z-40 lg:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        <div className="flex items-center gap-2 rounded-[22px] border border-[#C9A227]/60 bg-gradient-to-l from-[#5A1F1F] via-deep to-[#6B3A2A] p-2.5 shadow-[0_16px_40px_rgba(62,36,27,0.45)]">
          <button type="button" onClick={() => setOpen(true)}
            className="flex min-h-[52px] flex-1 items-center gap-3 rounded-2xl px-3 text-start text-[#FFF3D6] transition active:scale-[0.98]"
            aria-label={`شوف السلة، ${count} قطعة، الإجمالي ${money(subtotal)}`}>
            <span className="relative grid h-11 w-11 flex-none place-items-center rounded-full bg-[#FFF3D6]/15 text-xl" aria-hidden="true">
              🧺
              <span key={count} className="cart-count-pop absolute -top-1.5 -end-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-[#C9A227] px-1 text-xs font-extrabold text-[#3E241B]">
                {count.toLocaleString("ar-EG")}
              </span>
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-bold">شوف السلة</span>
              <span className="block truncate text-xs text-[#FFE9B8]/90">
                {count.toLocaleString("ar-EG")} قطعة • {money(subtotal)}
              </span>
            </span>
          </button>
          <Link href="/checkout"
            className="flex min-h-[52px] flex-none items-center rounded-2xl bg-gradient-to-l from-[#E9C766] to-[#C9A227] px-5 font-extrabold text-[#3E241B] shadow transition hover:brightness-105 active:scale-[0.97]">
            إتمام الطلب
          </Link>
        </div>
      </div>
    </>
  );
}
