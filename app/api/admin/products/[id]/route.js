import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function productPayload(body) {
  const payload = {};
  const fields = {
    name: "name",
    slug: "slug",
    category: "category",
    product_type: "product_type",
    description: "description",
    price_cents: "price_cents",
    compare_at_price_cents: "compare_at_price_cents",
    badge: "badge",
    image_url: "image_url",
    image_path: "image_path",
    is_active: "is_active",
    sort_order: "sort_order",
    metadata: "metadata",
  };

  Object.entries(fields).forEach(([key, column]) => {
    if (body[key] !== undefined) payload[column] = body[key];
  });
  if (body.productType !== undefined) payload.product_type = body.productType;
  if (body.priceCents !== undefined) payload.price_cents = body.priceCents;
  if (body.compareAtPriceCents !== undefined) payload.compare_at_price_cents = body.compareAtPriceCents;
  if (body.isActive !== undefined) payload.is_active = body.isActive;
  if (body.sortOrder !== undefined) payload.sort_order = body.sortOrder;

  ["name", "slug", "category", "product_type", "description", "badge", "image_url", "image_path"].forEach((key) => {
    if (payload[key] !== undefined && payload[key] !== null) payload[key] = String(payload[key]).trim();
  });
  ["price_cents", "compare_at_price_cents", "sort_order"].forEach((key) => {
    if (payload[key] !== undefined && payload[key] !== null && payload[key] !== "") payload[key] = Number(payload[key]);
  });
  if (payload.is_active !== undefined) payload.is_active = Boolean(payload.is_active);
  if (payload.metadata !== undefined && typeof payload.metadata !== "object") payload.metadata = {};

  return payload;
}

export async function PATCH(request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const payload = productPayload(await request.json());
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    return NextResponse.json({ product: data });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao atualizar produto." }, { status: error.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao remover produto." }, { status: error.status || 500 });
  }
}
