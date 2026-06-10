import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const FALLBACK_PRODUCTS = [
  {
    category: "capinha",
    kind: "case",
    label: "Capinhas",
    title: "Capinha personalizada",
    price: "49,90",
    priceCents: 4990,
    art: "purple-case",
    badge: "Mais pedido",
    slug: "capinha-personalizada",
  },
  {
    category: "quadro",
    kind: "frame",
    label: "Quadros",
    title: "Quadro personalizado",
    price: "39,90",
    priceCents: 3990,
    art: "art-frame",
    slug: "quadro-personalizado",
  },
  {
    category: "capinha",
    kind: "case",
    label: "Capinhas",
    title: "Capinha com foto",
    price: "54,90",
    priceCents: 5490,
    art: "black-case",
    badge: "Novo",
    slug: "capinha-com-foto",
  },
  {
    category: "kit",
    kind: "kit",
    label: "Kits",
    title: "Kit capinha + quadro",
    price: "79,90",
    priceCents: 7990,
    art: "art-kit",
    slug: "kit-capinha-quadro",
  },
  {
    category: "teste",
    kind: "case",
    label: "Teste",
    title: "Teste Pix",
    price: "1,00",
    priceCents: 100,
    art: "test-product",
    badge: "Teste Pix",
    slug: "teste-pix",
  },
];

export const PRODUCT_PRICES = FALLBACK_PRODUCTS.reduce((prices, product) => {
  prices[product.title] = {
    cents: product.priceCents,
    decimal: centsToDecimal(product.priceCents),
  };
  return prices;
}, {});

export const PRODUCT_SHIPPING_DIMENSIONS = {
  "Capinha personalizada": { quantity: 1, height: 4, width: 16, length: 20, weight: 0.15 },
  "Capinha com foto": { quantity: 1, height: 4, width: 16, length: 20, weight: 0.15 },
  "Quadro personalizado": { quantity: 1, height: 5, width: 35, length: 45, weight: 0.85 },
  "Kit capinha + quadro": { quantity: 1, height: 7, width: 35, length: 45, weight: 1 },
  "Teste Pix": { quantity: 1, height: 4, width: 16, length: 20, weight: 0.03 },
};

const CATEGORY_LABELS = {
  capinha: "Capinhas",
  quadro: "Quadros",
  kit: "Kits",
  teste: "Teste",
};

const CATEGORY_DIMENSIONS = {
  capinha: { quantity: 1, height: 4, width: 16, length: 20, weight: 0.15 },
  quadro: { quantity: 1, height: 5, width: 35, length: 45, weight: 0.85 },
  kit: { quantity: 1, height: 7, width: 35, length: 45, weight: 1 },
  teste: { quantity: 1, height: 4, width: 16, length: 20, weight: 0.03 },
};

function formatPrice(cents) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(cents || 0) / 100);
}

function inferArt(product) {
  const category = String(product.category ?? "").toLowerCase();
  const name = String(product.name ?? "").toLowerCase();

  if (product.metadata?.art) return product.metadata.art;
  if (category === "quadro") return "art-frame";
  if (category === "kit") return "art-kit";
  if (category === "teste" || name.includes("teste")) return "test-product";
  if (name.includes("foto")) return "black-case";
  return "purple-case";
}

export function normalizeProduct(product) {
  const category = String(product.category ?? "capinha").trim().toLowerCase();
  const priceCents = Number(product.price_cents ?? product.priceCents ?? 0);

  return {
    id: product.id,
    slug: product.slug,
    category,
    kind: ["case_style", "case_product"].includes(product.product_type ?? product.productType)
      ? "case"
      : product.product_type ?? product.productType ?? category,
    label: product.metadata?.label || CATEGORY_LABELS[category] || category,
    title: product.name,
    price: formatPrice(priceCents),
    priceCents,
    art: inferArt(product),
    badge: product.badge || "",
    imageUrl: product.image_url || "",
    metadata: product.metadata || {},
  };
}

export async function getCaseStyles() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .in("product_type", ["case_style", "case_product"])
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map(normalizeProduct);
  } catch (error) {
    console.warn("Falha ao buscar estilos de capinha:", error.message);
    return [];
  }
}

export async function getCaseTaxonomy() {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("products")
      .select("*")
      .in("product_type", ["style_group", "case_collection"])
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return {
      styles: (data ?? []).filter((item) => item.product_type === "style_group"),
      collections: (data ?? []).filter((item) => item.product_type === "case_collection"),
    };
  } catch (error) {
    console.warn("Falha ao buscar taxonomia de capinhas:", error.message);
    return { styles: [], collections: [] };
  }
}

export async function getCaseStyleBySlug(slug) {
  const styles = await getCaseStyles();
  return styles.find((style) => style.slug === slug) ?? null;
}

async function fetchSupabaseProducts() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getCatalogProducts() {
  try {
    const products = await fetchSupabaseProducts();
    if (!products.length) return FALLBACK_PRODUCTS;
    return products.map(normalizeProduct);
  } catch (error) {
    console.warn("Usando produtos locais. Falha ao buscar Supabase:", error.message);
    return FALLBACK_PRODUCTS;
  }
}

export async function getCatalogProductByName(productName) {
  const products = await getCatalogProducts();
  return products.find((product) => product.title === productName) ?? null;
}

export async function getProductPrice(productName) {
  const product = await getCatalogProductByName(productName);
  if (!product) return null;
  return {
    cents: product.priceCents,
    decimal: centsToDecimal(product.priceCents),
  };
}

export async function getProductShippingDimensions(productName) {
  const staticDimensions = PRODUCT_SHIPPING_DIMENSIONS[productName];
  if (staticDimensions) return staticDimensions;

  const product = await getCatalogProductByName(productName);
  if (!product) return null;

  const metadataDimensions = product.metadata?.shipping;
  if (metadataDimensions && typeof metadataDimensions === "object") {
    return {
      quantity: Number(metadataDimensions.quantity ?? 1),
      height: Number(metadataDimensions.height),
      width: Number(metadataDimensions.width),
      length: Number(metadataDimensions.length),
      weight: Number(metadataDimensions.weight),
    };
  }

  return CATEGORY_DIMENSIONS[product.category] ?? CATEGORY_DIMENSIONS.capinha;
}

export function centsToDecimal(cents) {
  return (Number(cents || 0) / 100).toFixed(2);
}
