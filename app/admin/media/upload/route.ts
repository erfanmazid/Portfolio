import { getAdmin } from "@/auth";
import { uploadMedia } from "@/lib/content/media";

export async function POST(request: Request) {
  if (!await getAdmin()) return Response.json({ error: "نشست مدیریت منقضی شده است." }, { status: 401 });
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || !URL.canParse(origin) || new URL(origin).host !== host) {
    return new Response(null, { status: 403 });
  }
  const length = Number(request.headers.get("content-length"));
  const type = request.headers.get("content-type") ?? "";
  if (!length || length > 2 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(type)) {
    return Response.json({ error: "تصویر باید PNG، JPEG یا WebP و حداکثر ۲ مگابایت باشد." }, { status: 400 });
  }
  try {
    const bytes = await request.arrayBuffer();
    const id = await uploadMedia(new File([bytes], "upload", { type }), "image");
    return Response.json({ id });
  } catch (error) {
    console.error("Media upload failed", error);
    return Response.json({ error: "تصویر ذخیره نشد. نوع فایل یا تنظیمات ذخیره‌سازی را بررسی کنید." }, { status: 400 });
  }
}
