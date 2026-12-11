"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import Logo from "./Logo";

const LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/menu", label: "المنيو" },
  { href: "/#services", label: "خدمات ملكية" },
  { href: "/track", label: "تتبع الطلب" },
];

export default function Header() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex w-[min(1180px,100%-32px)] flex-wrap items-center gap-x-3 gap-y-1 py-2 sm:flex-nowrap sm:py-3">
        <Link href="/" className="py-1" aria-label="المذاق الملكي — الرئيسية">
          <Logo />
        </Link>
        <button type="button" onClick={() => setOpen(true)}
          className="ms-auto flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-l from-[#7A1F1F] to-deep px-5 font-extrabold text-[#FFE9B8] shadow-[0_8px_22px_rgba(122,31,31,0.35)] transition hover:brightness-110 active:scale-95 sm:order-3 sm:ms-0"
          aria-label={`فتح السلة، ${count} قطعة`}>
          <span aria-hidden="true" className="text-lg leading-none">🧺</span>
          السلة
          <span key={count} className="cart-count-pop grid h-7 min-w-7 place-items-center rounded-full bg-gradient-to-l from-[#E9C766] to-[#C9A227] px-1.5 text-sm font-extrabold text-[#3E241B]">{count.toLocaleString("ar-EG")}</span>
        </button>
        <nav className="order-3 flex w-full justify-around border-t border-line pt-1 sm:order-2 sm:ms-auto sm:w-auto sm:justify-start sm:gap-1 sm:border-0 sm:pt-0" aria-label="التنقل الرئيسي">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : l.href.startsWith("/#") ? false : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center whitespace-nowrap rounded-full px-3 font-semibold sm:px-4 ${active ? "bg-sand text-[#5A3226]" : ""}`}>
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
