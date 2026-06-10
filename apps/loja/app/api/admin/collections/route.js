import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function payload(body) {
  return {
    name: String(body.name ?? "").trim(),
    slug: String(body.slug ?? "").trim(),
    category: "capinha",
    product_type: "case_collection",
    description: body.description ? String(body.description).trim() : null,
    price_cents: 0,
    is_active: Boolean(body.is_active ?? true),
    sort_order: Number(body.sort_order ?? 0),
    metadata: { style_slug: String(body.style_slug ?? "").trim() },
  };
}

export async function GET() {
  try {
    await requireAdminSession();
    const { data, error } = await getSupabaseAdmin().from("products").select("*").eq("product_type", "case_collection").order("sort_order");
    if (error) throw error;
    return NextResponse.json({ collections: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireAdminSession();
    const values = payload(await request.json());
    if (!values.name || !values.slug || !values.metadata.style_slug) return NextResponse.json({ error: "Preencha nome, slug e estilo." }, { status: 400 });
    const { data, error } = await getSupabaseAdmin().from("products").insert(values).select("*").single();
    if (error) throw error;
    return NextResponse.json({ collection: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 500 });
  }
}
