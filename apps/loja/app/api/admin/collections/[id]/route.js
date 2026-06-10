import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function payload(body) {
  return {
    name: String(body.name ?? "").trim(),
    slug: String(body.slug ?? "").trim(),
    description: body.description ? String(body.description).trim() : null,
    is_active: Boolean(body.is_active ?? true),
    sort_order: Number(body.sort_order ?? 0),
    metadata: { style_slug: String(body.style_slug ?? "").trim() },
  };
}

export async function PATCH(request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const { data, error } = await getSupabaseAdmin().from("products").update(payload(await request.json())).eq("id", id).eq("product_type", "case_collection").select("*").single();
    if (error) throw error;
    return NextResponse.json({ collection: data });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const { error } = await getSupabaseAdmin().from("products").delete().eq("id", id).eq("product_type", "case_collection");
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 500 });
  }
}
