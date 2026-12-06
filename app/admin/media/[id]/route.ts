import { getAdmin } from "@/auth";
import { readMediaForAdmin } from "@/lib/content/media";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getAdmin()) return new Response(null, { status: 404 });
  const media = await readMediaForAdmin((await params).id);
  if (!media) return new Response(null, { status: 404 });
  return new Response(media.bytes, { headers: {
    "Content-Type": media.contentType,
    ...(media.contentType === "application/pdf" && { "Content-Disposition": 'attachment; filename="resume.pdf"' }),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
