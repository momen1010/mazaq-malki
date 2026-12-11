import type { Metadata } from "next";
import "./admin.css";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "لوحة التحكم | المذاق الملكي",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
