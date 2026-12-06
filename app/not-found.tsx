import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-64 text-center text-white">
      <h1 className="text-4xl font-bold">صفحه پیدا نشد!</h1>
      <p className="text-lg mt-4">صفحه‌ای که به دنبال آن هستید وجود ندارد.</p>
      <Link href="/" className="mt-5 text-orenge-yellow underline">بازگشت به صفحهٔ اصلی</Link>
    </div>
  );
}
