import { NextResponse } from "next/server";

const popularModels = [
  "Apple iPhone 11", "Apple iPhone 12", "Apple iPhone 13", "Apple iPhone 14",
  "Apple iPhone 15", "Apple iPhone 15 Pro", "Apple iPhone 16", "Apple iPhone 16 Pro",
  "Samsung Galaxy A05", "Samsung Galaxy A15", "Samsung Galaxy A25", "Samsung Galaxy A35",
  "Samsung Galaxy A55", "Samsung Galaxy S21", "Samsung Galaxy S22", "Samsung Galaxy S23",
  "Samsung Galaxy S24", "Samsung Galaxy S25", "Samsung Galaxy M54",
  "Motorola Moto G24", "Motorola Moto G54", "Motorola Moto G84", "Motorola Edge 40",
  "Motorola Edge 50", "Xiaomi Redmi Note 12", "Xiaomi Redmi Note 13",
  "Xiaomi Redmi Note 14", "Xiaomi Poco X6", "Xiaomi Poco X7", "Xiaomi 13",
];

export async function GET(request) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json({ models: [] });

  const normalizedQuery = query.toLocaleLowerCase("pt-BR");
  const localMatches = popularModels.filter((model) =>
    model.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
  );

  try {
    const endpoint = new URL("https://www.wikidata.org/w/api.php");
    endpoint.searchParams.set("action", "wbsearchentities");
    endpoint.searchParams.set("format", "json");
    endpoint.searchParams.set("language", "pt");
    endpoint.searchParams.set("uselang", "pt");
    endpoint.searchParams.set("type", "item");
    endpoint.searchParams.set("limit", "15");
    endpoint.searchParams.set("search", `${query} celular`);

    const response = await fetch(endpoint, {
      headers: { "User-Agent": "CarinhaDoConserto/1.0 (contato@carinhadoconserto.com.br)" },
      next: { revalidate: 86400 },
    });
    if (!response.ok) throw new Error("Phone model provider unavailable");

    const data = await response.json();
    const remoteMatches = (data.search ?? [])
      .filter((item) => {
        const text = `${item.label ?? ""} ${item.description ?? ""}`.toLocaleLowerCase("pt-BR");
        return /celular|smartphone|telefone|iphone|galaxy|motorola|xiaomi|redmi|poco/.test(text);
      })
      .map((item) => item.label)
      .filter(Boolean);

    const models = [...new Set([...localMatches, ...remoteMatches])].slice(0, 10);
    return NextResponse.json({ models, source: "wikidata" });
  } catch {
    return NextResponse.json({ models: localMatches.slice(0, 10), source: "local-fallback" });
  }
}
