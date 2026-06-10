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

export async function PATCH(request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const payload = stylePayload(await request.json());
    const { data, error } = await getSupabaseAdmin()
      .from("products")
      .update(payload)
      .eq("id", id)
      .eq("product_type", "style_group")
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ style: data });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao atualizar estilo." }, { status: error.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const { error } = await getSupabaseAdmin()
      .from("products")
      .delete()
      .eq("id", id)
      .eq("product_type", "style_group");
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao remover estilo." }, { status: error.status || 500 });
  }
}
