import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const allowedFields = new Set([
  "status",
  "payment_status",
  "payment_method",
  "order_number",
]);

export async function PATCH(request, { params }) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const payload = {};
    Object.entries(body).forEach(([key, value]) => {
      if (allowedFields.has(key)) payload[key] = value;
    });
    if (payload.status === "paid") payload.payment_status = "paid";
    if (payload.status === "canceled") payload.payment_status = "canceled";
    if (payload.status === "awaiting_payment") payload.payment_status = "pending";

    if (!Object.keys(payload).length) {
      return NextResponse.json({ error: "Nada para atualizar." }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("orders")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    return NextResponse.json({ order: data });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao atualizar pedido." }, { status: error.status || 500 });
  }
}
