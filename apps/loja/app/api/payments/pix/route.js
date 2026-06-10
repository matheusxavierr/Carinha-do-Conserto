import { NextResponse } from "next/server";
import { createImmediatePixCharge } from "@/lib/efi-pix";
import { centsToDecimal, getProductPrice } from "@/lib/products";
import { getShippingOption } from "@/lib/superfrete";
import { attachPixPaymentToOrder } from "@/lib/orders";

export const runtime = "nodejs";

const attempts = new Map();
const RATE_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT = 5;

function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

export async function POST(request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientId = forwardedFor?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const recentAttempts = (attempts.get(clientId) ?? []).filter(
      (timestamp) => now - timestamp < RATE_WINDOW,
    );
    if (recentAttempts.length >= RATE_LIMIT) {
      return NextResponse.json(
        { error: "Muitas tentativas. Aguarde alguns minutos." },
        { status: 429 },
      );
    }
    attempts.set(clientId, [...recentAttempts, now]);

    const body = await request.json();
    const requestedItems = Array.isArray(body.items) && body.items.length
      ? body.items
      : [{ productName: body.productName, quantity: 1 }];
    const pricedItems = await Promise.all(requestedItems.map(async (item) => ({
      ...item,
      quantity: Math.max(1, Number(item.quantity || 1)),
      price: await getProductPrice(item.productName),
    })));
    const price = pricedItems[0]?.price;
    const cpf = onlyDigits(body.cpf);
    const name = String(body.name ?? "").trim();
    const destinationPostalCode = onlyDigits(body.destinationPostalCode);

    if (!price || pricedItems.some((item) => !item.price)) {
      return NextResponse.json({ error: "Produto invalido." }, { status: 400 });
    }
    if (cpf.length !== 11 || name.length < 3) {
      return NextResponse.json({ error: "Nome ou CPF invalido." }, { status: 400 });
    }
    if (!body.shippingServiceId || destinationPostalCode.length !== 8) {
      return NextResponse.json({ error: "Frete invalido para gerar o Pix." }, { status: 400 });
    }

    const shipping = await getShippingOption({
      productName: body.productName,
      destinationPostalCode,
      serviceId: body.shippingServiceId,
    });
    if (!shipping) {
      return NextResponse.json({ error: "Opcao de frete indisponivel." }, { status: 400 });
    }

    const productTotalCents = pricedItems.reduce((total, item) => total + item.price.cents * item.quantity, 0);
    const totalCents = productTotalCents + shipping.priceCents;
    const payment = await createImmediatePixCharge({
      amount: centsToDecimal(totalCents),
      cpf,
      name,
      description: `Pedido com ${pricedItems.length} item(ns) + frete - Carinha do Conserto`,
    });

    await attachPixPaymentToOrder({
      orderId: body.orderId,
      txid: payment.txid,
      payment,
      amountCents: totalCents,
    });

    return NextResponse.json({
      ...payment,
      orderId: body.orderId,
      productAmount: centsToDecimal(productTotalCents),
      shipping,
      totalAmount: centsToDecimal(totalCents),
    }, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar cobranca Pix:", error);
    const configurationError = error.message?.startsWith("Configuracao Pix incompleta")
      || error.message?.startsWith("Configura");
    const debug = process.env.NODE_ENV !== "production"
      ? {
          message: error.message,
          status: error.status,
          code: error.details?.nome || error.details?.name || error.details?.codigo || error.code,
          detail: error.details?.mensagem || error.details?.detail || error.details?.message,
        }
      : undefined;
    return NextResponse.json(
      {
        error: configurationError
          ? "O pagamento Pix ainda nao foi configurado."
          : "Nao foi possivel gerar o Pix. Tente novamente.",
        debug,
      },
      { status: configurationError ? 503 : 502 },
    );
  }
}
