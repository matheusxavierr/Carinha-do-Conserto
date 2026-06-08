import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function productPayload(body) {
  return {
    name: String(body.name ?? "").trim(),
    slug: String(body.slug ?? "").trim(),
    category: String(body.category ?? "").trim(),
    product_type: String(body.product_type ?? body.productType ?? "").trim(),
    description: body.description ? String(body.description).trim() : null,
    price_cents: Number(body.price_cents ?? body.priceCents ?? 0),
    compare_at_price_cents: body.compare_at_price_cents || body.compareAtPriceCents
      ? Number(body.compare_at_price_cents ?? body.compareAtPriceCents)
      : null,
    badge: body.badge ? String(body.badge).trim() : null,
    image_url: body.image_url ? String(body.image_url).trim() : null,
    image_path: body.image_path ? String(body.image_path).trim() : null,
    is_active: Boolean(body.is_active ?? body.isActive ?? true),
    sort_order: Number(body.sort_order ?? body.sortOrder ?? 0),
    metadata: body.metadata && typeof body.metadata === "object" ? body.metadata : {},
  };
}

export async function GET() {
  try {
    await requireAdminSession();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ products: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao listar produtos." }, { status: error.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireAdminSession();
    const payload = productPayload(await request.json());
    if (!payload.name || !payload.slug || !payload.category || !payload.product_type) {
      return NextResponse.json({ error: "Preencha nome, slug, categoria e tipo." }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("products")
      .insert(payload)
      .select("*")
      .single();

    if (error) throw error;
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao criar produto." }, { status: error.status || 500 });
  }
}
