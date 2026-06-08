import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createAdminSessionValue, getAdminCookieOptions } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { login, password } = await request.json();
    const adminLogin = process.env.ADMIN_LOGIN;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminLogin || !adminPassword) {
      return NextResponse.json({ error: "Admin ainda nao configurado." }, { status: 503 });
    }

    if (String(login ?? "") !== adminLogin || String(password ?? "") !== adminPassword) {
      return NextResponse.json({ error: "Login ou senha invalidos." }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      ADMIN_COOKIE_NAME,
      createAdminSessionValue(adminLogin),
      getAdminCookieOptions(),
    );
    return response;
  } catch {
    return NextResponse.json({ error: "Nao foi possivel entrar." }, { status: 400 });
  }
}
