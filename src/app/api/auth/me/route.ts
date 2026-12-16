import { NextResponse } from "next/server";
import { getCurrentVisitor, isAdminSession } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentVisitor();
  if (!isAdminSession(user)) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 401 }
    );
  }
  return NextResponse.json(
    { authenticated: true, user },
    { status: 200 }
  );
}
