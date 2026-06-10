import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function stylePayload(body) {
  return {
    name: String(body.name ?? "").trim(),
    slug: String(body.slug ?? "").trim(),
    category: "capinha",
    product_type: "style_group",
    description: body.description ? String(body.description).trim() : null,
    price_cents: 0,
    is_active: Boolean(body.is_active ?? true),
    sort_order: Number(body.sort_order ?? 0),
    metadata: {
      icon: String(body.icon ?? "").trim(),
    },
  };
}

export async function GET() {
  try {
    await requireAdminSession();
    const { data, error } = await getSupabaseAdmin()
      .from("products")
      .select("*")
      .eq("product_type", "style_group")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ styles: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao listar estilos." }, { status: error.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireAdminSession();
    const payload = stylePayload(await request.json());
    if (!payload.name || !payload.slug) {
      return NextResponse.json({ error: "Preencha nome e slug." }, { status: 400 });
    }
    const { data, error } = await getSupabaseAdmin()
      .from("products")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ style: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao criar estilo." }, { status: error.status || 500 });
  }
}
