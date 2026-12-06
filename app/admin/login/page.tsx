import Link from "next/link";
import { redirect } from "next/navigation";
import { authConfigured, getAdmin } from "@/auth";
import { login } from "../session-actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getAdmin()) redirect("/admin/");
  const { error } = await searchParams;
  const configured = authConfigured();
  return (
    <section className="mx-auto grid max-w-md gap-5 rounded-3xl border-2 border-light-gray bg-light-black p-6">
      <Link href="/" className="justify-self-start text-sm text-gray-300 underline">بازگشت به سایت</Link>
      <h1 className="text-2xl font-bold">ورود به پنل مدیریت</h1>
      {configured ? (
        <form action={login} className="grid gap-4">
          {error && <p role="alert" className="text-sm text-red-300">ورود انجام نشد. با حساب GitHub مجاز دوباره تلاش کنید.</p>}
          <button className="justify-self-start rounded-lg bg-orenge-yellow px-5 py-3 font-semibold text-black">ورود با GitHub</button>
        </form>
      ) : <p className="text-gray-300">ورود مدیر در این محیط فعال نیست. تنظیمات GitHub OAuth و حساب مجاز را بررسی کنید.</p>}
    </section>
  );
}
