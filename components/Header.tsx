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
          className="ms-auto flex min-h-11 items-center gap-2 rounded-full bg-deep px-4 font-bold text-[#FFF3D6] sm:order-3 sm:ms-0"
          aria-label={`فتح السلة، ${count} صنف`}>
          السلة
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-sand px-1.5 text-sm text-[#5A3226]">{count.toLocaleString("ar-EG")}</span>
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
