import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "مدیریت پورتفولیو",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-5xl py-8 text-white">{children}</main>;
}
