import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { expirePendingPaymentOrders } from "@/lib/orders";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    await requireAdminSession();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const supabase = getSupabaseAdmin();
    await expirePendingPaymentOrders();
    let query = supabase
      .from("orders")
      .select(`
        *,
        order_customers(*),
        order_addresses(*),
        order_items(*),
        order_shipping(*),
        order_payments(*),
        order_files(*)
      `)
      .order("created_at", { ascending: false });

    if (status) query = query.eq("status", status);

    const { data, error } = await query;
    if (error) throw error;

    const orders = await Promise.all((data ?? []).map(async (order) => {
      const files = await Promise.all((order.order_files ?? []).map(async (file) => {
        if (!file.file_path) return file;
        const { data: signed } = await supabase.storage
          .from("order-files")
          .createSignedUrl(file.file_path, 60 * 60);
        return { ...file, signed_url: signed?.signedUrl ?? null };
      }));
      return { ...order, order_files: files };
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Erro ao listar pedidos." }, { status: error.status || 500 });
  }
}
