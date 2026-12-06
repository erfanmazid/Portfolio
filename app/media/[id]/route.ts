import { readPublishedMedia } from "@/lib/content/media";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const media = await readPublishedMedia((await params).id);
  if (!media) return new Response(null, { status: 404 });
  return new Response(media.bytes, { headers: {
    "Content-Type": media.contentType,
    ...(media.contentType === "application/pdf" && { "Content-Disposition": 'attachment; filename="resume.pdf"' }),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
