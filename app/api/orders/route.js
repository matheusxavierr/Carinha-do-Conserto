import { NextResponse } from "next/server";
import { createPendingOrder } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const payload = await request.json();
    const { order, shipping, amounts } = await createPendingOrder(payload);

    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.order_number,
        status: order.status,
        paymentStatus: order.payment_status,
      },
      shipping,
      amounts,
    }, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar pedido:", error);
    return NextResponse.json(
      { error: error.message || "Nao foi possivel registrar o pedido." },
      { status: error.status || 500 },
    );
  }
}
