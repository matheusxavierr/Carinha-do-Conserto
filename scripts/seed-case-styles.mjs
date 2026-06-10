import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return fs.readFileSync(filePath, "utf8").split(/\r?\n/).reduce((env, line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return env;
    const separator = trimmed.indexOf("=");
    if (separator < 1) return env;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    env[key] = value;
    return env;
  }, {});
}

const localEnv = readEnvFile(path.resolve("apps/loja/.env.local"));
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || localEnv.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || localEnv.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY em apps/loja/.env.local.");
}

const styles = [
  {
    name: "Noite Roxa",
    slug: "noite-roxa",
    category: "capinha",
    product_type: "case_product",
    description: "Composicao abstrata em roxo e preto, com visual marcante.",
    price_cents: 5990,
    badge: "Mais pedido",
    is_active: true,
    sort_order: 1,
    metadata: { label: "Capinhas", style_slug: "geek", collection_slug: "games", art: "style-purple" },
  },
  {
    name: "Flores do Sul",
    slug: "flores-do-sul",
    category: "capinha",
    product_type: "case_product",
    description: "Estampa floral leve em tons claros e lilas.",
    price_cents: 5990,
    badge: "Novo",
    is_active: true,
    sort_order: 2,
    metadata: { label: "Capinhas", style_slug: "minimalista", collection_slug: "florais", art: "style-floral" },
  },
  {
    name: "Mapa de Memorias",
    slug: "mapa-de-memorias",
    category: "capinha",
    product_type: "case_product",
    description: "Geometria contemporanea para fotos, frases e lembrancas.",
    price_cents: 5990,
    badge: null,
    is_active: true,
    sort_order: 3,
    metadata: { label: "Capinhas", style_slug: "futebol", collection_slug: "selecao-brasileira", art: "style-grid" },
  },
];

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data, error } = await supabase
  .from("products")
  .upsert(styles, { onConflict: "slug" })
  .select("id,name,slug");

if (error) throw error;
console.log(`${data.length} estilos cadastrados ou atualizados.`);
