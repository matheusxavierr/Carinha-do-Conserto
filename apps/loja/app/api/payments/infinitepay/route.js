import { NextResponse } from "next/server";
import { createInfinitePayCheckout } from "@/lib/infinitepay";
import { getProductPrice } from "@/lib/products";
import { getShippingOption } from "@/lib/superfrete";
import { attachCardPaymentToOrder } from "@/lib/orders";

export const runtime = "nodejs";

const attempts = new Map();
const RATE_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT = 8;

function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

function cleanPhone(value = "") {
  const digits = onlyDigits(value);
  return digits.startsWith("55") ? `+${digits}` : `+55${digits}`;
}

function makeOrderNsu() {
  return `cdc_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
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
    const name = String(body.customer?.name ?? "").trim();
    const email = String(body.customer?.email ?? "").trim();
    const phone = cleanPhone(body.customer?.phone);
    const destinationPostalCode = onlyDigits(body.destinationPostalCode ?? body.address?.cep);

    if (!price || pricedItems.some((item) => !item.price)) return NextResponse.json({ error: "Produto invalido." }, { status: 400 });
    if (name.length < 3 || !email.includes("@") || phone.length < 13) {
      return NextResponse.json({ error: "Dados do cliente invalidos." }, { status: 400 });
    }
    if (!body.shippingServiceId || destinationPostalCode.length !== 8) {
      return NextResponse.json({ error: "Frete invalido para gerar o checkout." }, { status: 400 });
    }

    const shipping = await getShippingOption({
      productName: body.productName,
      destinationPostalCode,
      serviceId: body.shippingServiceId,
    });
    if (!shipping) {
      return NextResponse.json({ error: "Opcao de frete indisponivel." }, { status: 400 });
    }

    const origin = request.headers.get("origin") || new URL(request.url).origin;
    const redirectUrl = process.env.INFINITEPAY_REDIRECT_URL || `${origin}/pagamento/sucesso`;
    const webhookUrl = process.env.INFINITEPAY_WEBHOOK_URL || undefined;
    const productTotalCents = pricedItems.reduce((total, item) => total + item.price.cents * item.quantity, 0);
    const totalCents = productTotalCents + shipping.priceCents;
    const orderNsu = body.orderNsu || body.orderNumber || makeOrderNsu();

    const checkout = await createInfinitePayCheckout({
      productName: body.productName,
      amountCents: totalCents,
      items: [
        ...pricedItems.map((item) => ({
          quantity: item.quantity,
          price: item.price.cents,
          description: `${item.productName}${item.phoneModel ? ` - ${item.phoneModel}` : ""}`,
        })),
        {
          quantity: 1,
          price: shipping.priceCents,
          description: `Frete - ${shipping.name}${shipping.company ? ` (${shipping.company})` : ""}`,
        },
      ],
      orderNsu,
      customer: { name, email, phone },
      address: {
        cep: destinationPostalCode,
        street: body.address?.street,
        neighborhood: body.address?.neighborhood,
        number: body.address?.number,
        complement: body.address?.complement,
      },
      redirectUrl,
      webhookUrl,
    });

    await attachCardPaymentToOrder({
      orderId: body.orderId,
      checkout,
      orderNsu,
      amountCents: totalCents,
    });

    return NextResponse.json({
      ...checkout,
      orderId: body.orderId,
      shipping,
      productAmountCents: productTotalCents,
      totalAmountCents: totalCents,
    }, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar checkout InfinitePay:", error);
    const configurationError = error.message?.startsWith("Configuracao InfinitePay incompleta")
      || error.message?.startsWith("Configura");
    const debug = process.env.NODE_ENV !== "production"
      ? {
          message: error.message,
          status: error.status,
          details: error.details,
        }
      : undefined;

    return NextResponse.json(
      {
        error: configurationError
          ? "O pagamento por cartao ainda nao foi configurado."
          : "Nao foi possivel gerar o checkout seguro. Tente novamente.",
        debug,
      },
      { status: configurationError ? 503 : 502 },
    );
  }
}
