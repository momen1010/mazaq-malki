import Link from "next/link";
import { CATS, PAYMENT_PHONE, WHATSAPP_NUMBER } from "@/lib/data";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-16 bg-deep text-[#F7E7C3]">
      <div className="mx-auto grid w-[min(1180px,100%-32px)] gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-2 text-sm leading-7 opacity-90">مخبوزات مصرية تُخبز طازجة كل يوم على الحجر، من الفينو والفطير المشلتت للجاتوه والكنافة بالقشطة، وعسل ومكسرات مختارة.</p>
        </div>
        <nav aria-label="روابط سريعة">
          <p className="font-bold">روابط سريعة</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="underline-offset-4 hover:underline" href="/">الرئيسية</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/menu">المنيو</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/checkout">إتمام الطلب</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/track">تتبع الطلب</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/fino-daily">اشتراك الفينو اليومي (اختياري)</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/cake-designer">صمّم تورتتك</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/gift-box">علبة الهدية الملكية</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/occasions">حجز المناسبات</Link></li>
          </ul>
        </nav>
        <nav aria-label="أقسام المنيو">
          <p className="font-bold">الأقسام</p>
          <ul className="mt-3 space-y-2 text-sm">
            {CATS.map((c) => (
              <li key={c.id}><Link className="underline-offset-4 hover:underline" href={`/menu?cat=${c.id}`}>{c.name}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-bold">الفرن</p>
          <address className="mt-3 text-sm not-italic leading-7 opacity-90">
            مغاغة، محافظة المنيا — التوصيل داخل مغاغة وبدون حد أدنى للطلب<br />
            يوميًا من ٦ صباحًا حتى ١١ مساءً<br />
            <a className="underline-offset-4 hover:underline" href={`tel:+${WHATSAPP_NUMBER}`} dir="ltr">{PAYMENT_PHONE}</a><br />
            <a className="underline-offset-4 hover:underline" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">اطلب واتساب على نفس الرقم</a>
          </address>
          <p className="mt-3 text-xs opacity-75">الدفع كاش عند الاستلام أو فودافون كاش / إنستا باي على نفس الرقم، والطلبات تُرسل عبر واتساب.</p>
        </div>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-sm opacity-85">© {new Date().getFullYear().toLocaleString("ar-EG", { useGrouping: false })} المذاق الملكي — طازج من الفرن النهاردة</div>
    </footer>
  );
}
