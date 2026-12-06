import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { logout } from "../session-actions";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  if (!await getAdmin()) redirect("/admin/login/");
  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-light-gray bg-light-black p-4">
        <nav aria-label="مدیریت" className="flex flex-wrap gap-4">
          <Link className="font-bold text-white" href="/admin/">مدیریت پورتفولیو</Link>
          <Link className="text-gray-300 underline" href="/admin/projects/">پروژه‌ها</Link>
          <Link className="text-gray-300 underline" href="/admin/content/">محتوای سایت</Link>
          <Link className="text-gray-300 underline" href="/admin/backup/">پشتیبان</Link>
          <Link className="text-gray-300 underline" href="/">نمایش سایت</Link>
        </nav>
        <form action={logout}><button className="text-orenge-yellow">خروج</button></form>
      </header>
      {children}
    </div>
  );
}
