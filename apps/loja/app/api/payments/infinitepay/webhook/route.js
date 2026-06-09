import { NextResponse } from "next/server";
import { markCardPaymentPaid } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  if (!payload?.order_nsu && !payload?.invoice_slug) {
    return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
  }

  console.info("Webhook InfinitePay recebido:", {
    order_nsu: payload.order_nsu,
    invoice_slug: payload.invoice_slug,
    amount: payload.amount,
    paid_amount: payload.paid_amount,
    capture_method: payload.capture_method,
    transaction_nsu: payload.transaction_nsu,
  });

  const status = String(payload.status ?? payload.payment_status ?? payload.transaction_status ?? "").toLowerCase();
  const paidAmount = Number(payload.paid_amount ?? 0);
  const isPaid = paidAmount > 0 || ["paid", "approved", "completed", "confirmed"].includes(status);

  if (isPaid) {
    await markCardPaymentPaid({
      providerOrderId: payload.order_nsu,
      payload,
    });
  }

  return NextResponse.json({ ok: true });
}
