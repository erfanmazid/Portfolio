import { getAdmin } from "@/auth";
import { exportContent } from "@/lib/content/repository";

export async function GET() {
  if (!await getAdmin()) return new Response(null, { status: 404 });
  return new Response(await exportContent(), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="portfolio-content.json"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
