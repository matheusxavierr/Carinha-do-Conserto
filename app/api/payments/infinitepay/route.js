import { NextResponse } from "next/server";
import { createInfinitePayCheckout } from "@/lib/infinitepay";
import { getProductPrice } from "@/lib/products";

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
    const price = getProductPrice(body.productName);
    const name = String(body.customer?.name ?? "").trim();
    const email = String(body.customer?.email ?? "").trim();
    const phone = cleanPhone(body.customer?.phone);

    if (!price) return NextResponse.json({ error: "Produto inválido." }, { status: 400 });
    if (name.length < 3 || !email.includes("@") || phone.length < 13) {
      return NextResponse.json({ error: "Dados do cliente inválidos." }, { status: 400 });
    }

    const origin = request.headers.get("origin") || new URL(request.url).origin;
    const redirectUrl = process.env.INFINITEPAY_REDIRECT_URL || `${origin}/pagamento/sucesso`;
    const webhookUrl = process.env.INFINITEPAY_WEBHOOK_URL || undefined;

    const checkout = await createInfinitePayCheckout({
      productName: body.productName,
      amountCents: price.cents,
      orderNsu: body.orderNsu || makeOrderNsu(),
      customer: { name, email, phone },
      address: {
        cep: onlyDigits(body.address?.cep),
        street: body.address?.street,
        neighborhood: body.address?.neighborhood,
        number: body.address?.number,
        complement: body.address?.complement,
      },
      redirectUrl,
      webhookUrl,
    });

    return NextResponse.json(checkout, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar checkout InfinitePay:", error);
    const configurationError = error.message?.startsWith("Configuração InfinitePay incompleta");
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
          ? "O pagamento por cartão ainda não foi configurado."
          : "Não foi possível gerar o checkout seguro. Tente novamente.",
        debug,
      },
      { status: configurationError ? 503 : 502 },
    );
  }
}
