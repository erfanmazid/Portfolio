"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <section className="grid gap-4 rounded-2xl border border-light-gray bg-light-black p-6">
      <h1 className="text-xl font-bold">پنل بارگیری نشد</h1>
      <p className="text-gray-300">اتصال به ذخیره‌سازی و تنظیمات Vercel Blob را بررسی کنید و دوباره تلاش کنید.</p>
      <button onClick={reset} className="justify-self-start rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black">تلاش دوباره</button>
    </section>
  );
}
