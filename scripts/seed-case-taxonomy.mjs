import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function envFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return fs.readFileSync(filePath, "utf8").split(/\r?\n/).reduce((values, line) => {
    const separator = line.indexOf("=");
    if (separator < 1 || line.trim().startsWith("#")) return values;
    values[line.slice(0, separator).trim()] = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    return values;
  }, {});
}

const local = envFile(path.resolve("apps/loja/.env.local"));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || local.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || local.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Supabase nao configurado.");

const supabase = createClient(url, key, { auth: { persistSession: false } });

const styles = [
  ["Geek", "geek", "🎮", 1],
  ["Futebol", "futebol", "⚽", 2],
  ["Minimalista", "minimalista", "◇", 3],
].map(([name, slug, icon, sort_order]) => ({
  name, slug, category: "capinha", product_type: "style_group", price_cents: 0,
  description: `Estilo ${name}`, is_active: true, sort_order, metadata: { icon },
}));

const collections = [
  ["Kawaii", "kawaii", "geek", 1],
  ["Animes", "animes", "geek", 2],
  ["Games", "games", "geek", 3],
  ["Herois", "herois", "geek", 4],
  ["Flamengo", "flamengo", "futebol", 1],
  ["Palmeiras", "palmeiras", "futebol", 2],
  ["Figueirense", "figueirense", "futebol", 3],
  ["Selecao Brasileira", "selecao-brasileira", "futebol", 4],
  ["Florais", "florais", "minimalista", 1],
  ["Geometricos", "geometricos", "minimalista", 2],
].map(([name, slug, style_slug, sort_order]) => ({
  name, slug, category: "capinha", product_type: "case_collection", price_cents: 0,
  description: `${name} dentro de ${style_slug}`, is_active: true, sort_order, metadata: { style_slug },
}));

for (const rows of [styles, collections]) {
  const { error } = await supabase.from("products").upsert(rows, { onConflict: "slug" });
  if (error) throw error;
}

const productAssignments = [
  ["noite-roxa", { label: "Capinhas", style_slug: "geek", collection_slug: "games", art: "style-purple" }],
  ["flores-do-sul", { label: "Capinhas", style_slug: "minimalista", collection_slug: "florais", art: "style-floral" }],
  ["mapa-de-memorias", { label: "Capinhas", style_slug: "futebol", collection_slug: "selecao-brasileira", art: "style-grid" }],
];

for (const [slug, metadata] of productAssignments) {
  const { error } = await supabase.from("products").update({ product_type: "case_product", metadata }).eq("slug", slug);
  if (error) throw error;
}

console.log("Taxonomia e produtos de exemplo atualizados.");
