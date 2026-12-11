import Image from "next/image";
import { asset } from "@/lib/asset";

/**
 * شعار «المذاق الملكي» الرسمي الجديد (ذهبي/أحمر، تاج ودرع):
 * نسخة مقصوصة من التاج والدرع للهيدر، والنسخة الكاملة للفوتر.
 */
export function LogoMark({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <Image
      src={asset("/images/logo-mark-v2.jpg")}
      alt="شعار المذاق الملكي — تاج ودرع ملكي"
      width={288}
      height={288}
      className={`${className} rounded-full object-cover ring-1 ring-[#D9A441]/60`}
      priority
    />
  );
}

export function LogoFull({ className = "w-56" }: { className?: string }) {
  return (
    <Image
      src={asset("/images/logo-royal-v2.jpg")}
      alt="شعار المذاق الملكي THE ROYAL TASTE"
      width={512}
      height={444}
      className={`${className} h-auto rounded-3xl object-contain shadow-lg ring-1 ring-[#D9A441]/50`}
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
      <LogoMark className="h-16 w-16 flex-none drop-shadow-md ring-2 sm:h-[72px] sm:w-[72px]" />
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
