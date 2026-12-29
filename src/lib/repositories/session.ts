import { isExampleMode, loadExample } from "@/lib/example/mode";
import { createClient } from "@/lib/supabase/client";

/** Quem tem sessão iniciada (para saber que notas são suas). */
export async function fetchCurrentUserId(): Promise<string | null> {
  if (isExampleMode()) return (await loadExample()).currentUserId();
  const { data } = await createClient().auth.getSession();
  return data.session?.user.id ?? null;
}
