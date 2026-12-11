"use client";
import { useEffect, useState } from "react";
import { SCHEDULE } from "@/lib/data";

export default function BakeSchedule() {
  const [nowHour, setNowHour] = useState<number | null>(null);
  useEffect(() => { setNowHour(new Date().getHours()); }, []);
  const nextIdx = nowHour === null ? -1 : (() => {
    const i = SCHEDULE.findIndex((s) => s.h > nowHour);
    return i === -1 ? 0 : i;
  })();
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {SCHEDULE.map((s, i) => (
        <li key={s.h} className={`rounded-[18px] border p-4 ${i === nextIdx ? "border-terra bg-cream" : "border-line bg-surface"}`}>
          <p className="font-display text-xl text-deep dark:text-sand">{s.label}</p>
          <p className="mt-1 text-sm text-muted">{s.what}</p>
          {i === nextIdx && <p className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[#4C6B2F]"><span className="h-2.5 w-2.5 rounded-full bg-[#4C6B2F]" aria-hidden="true" />الدفعة الجاية من الفرن</p>}
        </li>
      ))}
    </ol>
  );
}
