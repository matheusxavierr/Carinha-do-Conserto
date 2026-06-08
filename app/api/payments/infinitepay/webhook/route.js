import { NextResponse } from "next/server";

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

  return NextResponse.json({ ok: true });
}
