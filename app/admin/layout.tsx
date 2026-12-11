import type { Metadata } from "next";
import { tokensCss } from "@/lib/admin-ds/tokens";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* نظام التصميم: التوكنز وكلاسات المكوّنات، من ملف واحد */}
      <style dangerouslySetInnerHTML={{ __html: tokensCss }} />
      {children}
    </>
  );
}
