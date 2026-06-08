import { NextResponse } from "next/server";
import { createImmediatePixCharge } from "@/lib/efi-pix";

export const runtime = "nodejs";

const PRODUCT_PRICES = {
  "Capinha personalizada": "49.90",
  "Capinha com foto": "54.90",
  "Quadro personalizado": "39.90",
  "Kit capinha + quadro": "79.90",
  "Teste Pix": "1.00",
};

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
    const amount = PRODUCT_PRICES[body.productName];
    const cpf = onlyDigits(body.cpf);
    const name = String(body.name ?? "").trim();

    if (!amount) {
      return NextResponse.json({ error: "Produto inválido." }, { status: 400 });
    }
    if (cpf.length !== 11 || name.length < 3) {
      return NextResponse.json({ error: "Nome ou CPF inválido." }, { status: 400 });
    }

    const payment = await createImmediatePixCharge({
      amount,
      cpf,
      name,
      description: `Pedido ${body.productName} - Carinha do Conserto`,
    });

    return NextResponse.json(payment, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar cobrança Pix:", error);
    const configurationError = error.message?.startsWith("Configuração Pix incompleta");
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
          ? "O pagamento Pix ainda não foi configurado."
          : "Não foi possível gerar o Pix. Tente novamente.",
        debug,
      },
      { status: configurationError ? 503 : 502 },
    );
  }
}
