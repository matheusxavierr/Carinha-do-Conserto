import { NextResponse } from "next/server";
import { quoteShipping } from "@/lib/superfrete";
import { getProductPrice } from "@/lib/products";

export const runtime = "nodejs";

function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

export async function POST(request) {
  try {
    const body = await request.json();
    const productName = String(body.productName ?? "");
    const destinationPostalCode = onlyDigits(body.destinationPostalCode ?? body.postalCode);

    if (!(await getProductPrice(productName))) {
      return NextResponse.json({ error: "Produto invalido." }, { status: 400 });
    }
    if (destinationPostalCode.length !== 8) {
      return NextResponse.json({ error: "CEP invalido para calcular o frete." }, { status: 400 });
    }

    const options = await quoteShipping({ productName, destinationPostalCode });
    if (!options.length) {
      return NextResponse.json(
        { error: "Nenhuma opcao de frete disponivel para este CEP." },
        { status: 404 },
      );
    }

    return NextResponse.json({ options });
  } catch (error) {
    console.error("Falha ao calcular frete:", error);
    const configurationError = error.message?.startsWith("Configuracao SuperFrete incompleta")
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
          ? "O calculo de frete ainda nao foi configurado."
          : error.status === 401 || error.status === 403
            ? "Token ou ambiente da SuperFrete invalidos. Verifique as configuracoes."
            : "Nao foi possivel calcular o frete. Confira o CEP e tente novamente.",
        debug,
      },
      { status: configurationError ? 503 : 502 },
    );
  }
}
