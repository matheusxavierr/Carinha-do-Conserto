import { getProductShippingDimensions } from "@/lib/products";

const SANDBOX_URL = "https://sandbox.superfrete.com";
const PRODUCTION_URL = "https://api.superfrete.com";

function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

function getConfig() {
  const config = {
    token: process.env.SUPERFRETE_TOKEN,
    sandbox: process.env.SUPERFRETE_SANDBOX !== "false",
    userAgent: process.env.SUPERFRETE_USER_AGENT || "Carinha do Conserto/1.0 (contato@carinhadoconserto.com.br)",
    originPostalCode: onlyDigits(process.env.SUPERFRETE_ORIGIN_POSTAL_CODE),
    services: process.env.SUPERFRETE_SERVICES || "1,2,17",
  };

  const missing = Object.entries({
    SUPERFRETE_TOKEN: config.token,
    SUPERFRETE_ORIGIN_POSTAL_CODE: config.originPostalCode,
  }).filter(([, value]) => !value).map(([name]) => name);

  if (missing.length) {
    throw new Error(`Configuração SuperFrete incompleta: ${missing.join(", ")}`);
  }

  return config;
}

function parsePriceToCents(value) {
  if (typeof value === "number") return Math.round(value * 100);
  const clean = String(value ?? "")
    .replace(/[^\d,.-]/g, "")
    .trim();
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : clean;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : null;
}

function normalizeQuote(option) {
  const priceCents = parsePriceToCents(option.price ?? option.custom_price ?? option.final_price);
  if (!priceCents) return null;

  const deliveryTime = option.delivery_time ?? option.custom_delivery_time ?? option.delivery_range?.max;
  const company = option.company?.name ?? option.company_name ?? option.carrier ?? "";
  const name = option.name ?? option.service ?? option.description ?? `Serviço ${option.id}`;

  return {
    id: String(option.id ?? option.service_id ?? name),
    name,
    company,
    priceCents,
    price: (priceCents / 100).toFixed(2),
    deliveryTime: deliveryTime ? Number(deliveryTime) : null,
  };
}

export async function quoteShipping({ productName, destinationPostalCode }) {
  if (productName === "Teste Pix") {
    return [{
      id: "test-free",
      name: "Teste sem frete",
      company: "Carinha do Conserto",
      priceCents: 0,
      price: "0.00",
      deliveryTime: 0,
    }];
  }

  const config = getConfig();
  const product = await getProductShippingDimensions(productName);
  if (!product) throw new Error("Produto sem dimensões de frete configuradas.");

  const baseUrl = config.sandbox ? SANDBOX_URL : PRODUCTION_URL;
  const response = await fetch(`${baseUrl}/api/v0/calculator`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "User-Agent": config.userAgent,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: { postal_code: config.originPostalCode },
      to: { postal_code: onlyDigits(destinationPostalCode) },
      services: config.services,
      options: {
        own_hand: false,
        receipt: false,
        insurance_value: 0,
        use_insurance_value: false,
      },
      products: [product],
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.error || "Erro ao calcular frete na SuperFrete");
    error.status = response.status;
    error.details = data;
    throw error;
  }

  const rawOptions = Array.isArray(data) ? data : data.data ?? data.services ?? data.options ?? [];
  return rawOptions
    .map(normalizeQuote)
    .filter(Boolean)
    .sort((a, b) => a.priceCents - b.priceCents);
}

export async function getShippingOption({ productName, destinationPostalCode, serviceId }) {
  const options = await quoteShipping({ productName, destinationPostalCode });
  return options.find((option) => option.id === String(serviceId)) ?? null;
}
