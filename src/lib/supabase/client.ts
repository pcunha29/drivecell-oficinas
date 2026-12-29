import { createBrowserClient } from "@supabase/ssr";
import { isExampleMode } from "@/lib/example/mode";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

export function createClient() {
  // A oficina de exemplo nunca fala com a base de dados, nem de quem tem sessão iniciada.
  if (isExampleMode()) throw new Error("A oficina de exemplo não usa a base de dados.");
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}
