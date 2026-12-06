import { authConfigured, handlers } from "@/auth";
import type { NextRequest } from "next/server";

export function GET(request: NextRequest) {
  return authConfigured() ? handlers.GET(request) : new Response(null, { status: 404 });
}

export function POST(request: NextRequest) {
  return authConfigured() ? handlers.POST(request) : new Response(null, { status: 404 });
}
