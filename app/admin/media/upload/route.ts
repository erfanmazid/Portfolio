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
  const kind = new URL(request.url).searchParams.get("kind") === "pdf" ? "pdf" : "image";
  const pdf = kind === "pdf";
  const supported = pdf ? type === "application/pdf" : ["image/png", "image/jpeg", "image/webp"].includes(type);
  if (!length || length > (pdf ? 3 : 2) * 1024 * 1024 || !supported) {
    return Response.json({ error: pdf ? "فایل رزومه باید PDF و حداکثر ۳ مگابایت باشد." : "تصویر باید PNG، JPEG یا WebP و حداکثر ۲ مگابایت باشد." }, { status: 400 });
  }
  try {
    const bytes = await request.arrayBuffer();
    const id = await uploadMedia(new File([bytes], "upload", { type }), kind);
    return Response.json({ id });
  } catch (error) {
    console.error("Media upload failed", error);
    return Response.json({ error: "فایل ذخیره نشد. نوع فایل یا تنظیمات ذخیره‌سازی را بررسی کنید." }, { status: 400 });
  }
}
