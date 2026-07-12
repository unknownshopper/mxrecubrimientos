import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  let body: { user?: string; pass?: string; next?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const user = String(body.user ?? "");
  const pass = String(body.pass ?? "");
  const next = typeof body.next === "string" && body.next.startsWith("/") ? body.next : "/pos";

  if (user !== "admin" || pass !== "demomx") {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, next });
  res.cookies.set({
    name: "mx_session",
    value: "1",
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
