import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigurado = Boolean(url && key);

let cliente: SupabaseClient | null = null;

// Solo se llama desde el panel, que ya exige variables (el middleware manda al login si faltan).
export function getSupabase(): SupabaseClient {
  if (!url || !key) throw new Error("Falta conectar la base de datos.");
  cliente ??= createBrowserClient(url, key);
  return cliente;
}
