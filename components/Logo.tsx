import Image from "next/image";
import { asset } from "@/lib/asset";

/**
 * شعار «المذاق الملكي» الرسمي (ذهبي/أحمر، تاج ودرع):
 * التاج والدرع في الهيدر جنب الاسم المكتوب نص، والنسخة الكاملة في الفوتر.
 * الملفات في public/logo، مقصوصة من الشعار الأصلي بخلفية شفافة.
 */
export function LogoMark({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <Image
      src={asset("/logo/logo-mark.png")}
      alt="شعار المذاق الملكي — تاج ودرع ملكي"
      width={288}
      height={288}
      className={`${className} object-contain drop-shadow-md`}
      priority
    />
  );
}

export function LogoFull({ className = "w-56" }: { className?: string }) {
  return (
    <Image
      src={asset("/logo/logo-full.png")}
      alt="شعار المذاق الملكي THE ROYAL TASTE"
      width={576}
      height={493}
      className={`${className} h-auto object-contain`}
    />
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  if (light) {
    return (
      <span className="block">
        <LogoFull className="w-52 max-w-full sm:w-60" />
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-16 w-16 flex-none sm:h-[72px] sm:w-[72px]" />
      <span className="leading-tight">
        <b className="font-display block text-2xl leading-tight text-deep dark:text-sand sm:text-3xl">
          المذاق الملكي
        </b>
        <small className="block text-[11px] font-semibold tracking-wide text-muted sm:text-xs">
          مخبوزات مصرية من الفرن
        </small>
      </span>
    </span>
  );
}
