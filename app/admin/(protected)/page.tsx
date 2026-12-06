import { redirect } from "next/navigation";
import { getAdmin } from "@/auth";

export default async function Dashboard() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login/");
  return (
    <section className="grid gap-3 rounded-2xl border border-light-gray bg-light-black p-6">
      <h1 className="text-2xl font-bold">پیشخوان مدیریت</h1>
      <p className="text-gray-300">{admin.name ? `خوش آمدید، ${admin.name}` : "نشست مدیر فعال است."}</p>
    </section>
  );
}
