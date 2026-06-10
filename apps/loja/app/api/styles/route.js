import { NextResponse } from "next/server";
import { getCaseStyles } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  const styles = await getCaseStyles();
  return NextResponse.json({ styles });
}
