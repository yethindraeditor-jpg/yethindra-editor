import { NextResponse } from "next/server";
import { clearSessionCookie, isHttpsRequest } from "@/lib/auth";

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(response, isHttpsRequest(request));
  return response;
}
