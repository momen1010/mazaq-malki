"use client";

import { usePathname } from "next/navigation";

/** هيدر وفوتر وسلة الموقع بيظهروا في كل الصفحات ما عدا لوحة التحكم. */
export default function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
