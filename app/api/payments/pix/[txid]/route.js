import { NextResponse } from "next/server";
import { getPixChargeStatus } from "@/lib/efi-pix";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  try {
    const { txid } = await params;
    if (!/^[a-zA-Z0-9]{26,35}$/.test(txid)) {
      return NextResponse.json({ error: "TXID inválido." }, { status: 400 });
    }

    return NextResponse.json(await getPixChargeStatus(txid));
  } catch (error) {
    console.error("Falha ao consultar cobrança Pix:", error);
    return NextResponse.json(
      { error: "Não foi possível consultar o pagamento." },
      { status: 502 },
    );
  }
}
