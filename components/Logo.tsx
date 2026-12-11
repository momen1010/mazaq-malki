/**
 * شعار «المذاق الملكي»: تاج ملكي فوق رغيف، تحيط به سنابل قمح،
 * بألوان الهوية. نسخة مستقلة في public/logo.svg.
 */
export function LogoMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="شعار المذاق الملكي">
      <circle cx="32" cy="32" r="30" fill="#894E40" />
      <circle cx="32" cy="32" r="27.5" fill="none" stroke="#EFD7A7" strokeWidth="1.4" strokeDasharray="2.5 3" opacity="0.85" />
      {/* سنابل القمح على الجانبين */}
      <g stroke="#C37960" strokeWidth="1.8" strokeLinecap="round" fill="#EFD7A7">
        <path d="M13 46c-1.5-6-1-12 1.5-17" fill="none" />
        <ellipse cx="12.2" cy="33" rx="2.1" ry="3.4" transform="rotate(-24 12.2 33)" stroke="none" />
        <ellipse cx="13.4" cy="39.5" rx="2.1" ry="3.4" transform="rotate(-24 13.4 39.5)" stroke="none" />
        <ellipse cx="15" cy="28.5" rx="2" ry="3.2" transform="rotate(-10 15 28.5)" stroke="none" />
        <path d="M51 46c1.5-6 1-12-1.5-17" fill="none" />
        <ellipse cx="51.8" cy="33" rx="2.1" ry="3.4" transform="rotate(24 51.8 33)" stroke="none" />
        <ellipse cx="50.6" cy="39.5" rx="2.1" ry="3.4" transform="rotate(24 50.6 39.5)" stroke="none" />
        <ellipse cx="49" cy="28.5" rx="2" ry="3.2" transform="rotate(10 49 28.5)" stroke="none" />
      </g>
      {/* التاج */}
      <g>
        <path d="M19 31 L21.5 19 L27.5 26 L32 16.5 L36.5 26 L42.5 19 L45 31 Z" fill="#EFD7A7" />
        <circle cx="21.5" cy="17.2" r="2.2" fill="#C37960" />
        <circle cx="32" cy="14.6" r="2.5" fill="#C37960" />
        <circle cx="42.5" cy="17.2" r="2.2" fill="#C37960" />
        <rect x="19" y="31" width="26" height="3.2" rx="1.6" fill="#C37960" />
        <circle cx="32" cy="26.5" r="2" fill="#894E40" />
      </g>
      {/* الرغيف */}
      <g>
        <path d="M17 45.5c0-4.8 6.7-8 15-8s15 3.2 15 8c0 2.2-1.8 3.8-4.2 3.8H21.2c-2.4 0-4.2-1.6-4.2-3.8Z" fill="#EEE0B9" />
        <path d="M24.5 42.5l3.2 3M32 41.2l3.2 3M39.5 42.5l-3.2 3" stroke="#9C634F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-11 w-11 flex-none drop-shadow-sm sm:h-12 sm:w-12" />
      <span className="leading-tight">
        <b className={`font-display block text-[22px] leading-tight sm:text-2xl ${light ? "text-[#F7E7C3]" : "text-deep dark:text-sand"}`}>
          المذاق الملكي
        </b>
        <small className={`hidden text-[11px] font-semibold tracking-wide sm:block ${light ? "text-[#EFD7A7]/85" : "text-muted"}`}>
          مخبوزات مصرية من الفرن
        </small>
      </span>
    </span>
  );
}
