import { createClient } from "@supabase/supabase-js";

function normalizeSupabaseUrl(rawUrl) {
  const trimmedUrl = String(rawUrl ?? "").trim();
  if (!trimmedUrl) return "";

  return trimmedUrl
    .replace(/\/rest\/v1\/?$/i, "")
    .replace(/\/+$/g, "");
}

export function getSupabaseAdmin() {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

  if (!url || !serviceRoleKey) {
    throw new Error("Configuracao Supabase incompleta: NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY");
  }

  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL deve ser a URL base do projeto, no formato https://seu-projeto.supabase.co");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
