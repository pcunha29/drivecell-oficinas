import { isExampleMode, loadExample } from "@/lib/example/mode";
import { createClient } from "@/lib/supabase/client";
import type { OrderNoteRow } from "@/lib/supabase/database.types";
import type { OrderNote } from "@/types";

export function mapOrderNote(row: OrderNoteRow): OrderNote {
  return {
    id: row.id,
    orderId: row.order_id,
    body: row.body,
    authorId: row.author_id,
    authorName: row.author_name,
    createdAt: row.created_at,
  };
}

/** Notas de uma ou mais ordens, da mais antiga para a mais recente. */
export async function fetchOrderNotes(orderIds: string[]): Promise<OrderNote[]> {
  if (orderIds.length === 0) return [];
  if (isExampleMode()) return (await loadExample()).fetchOrderNotes(orderIds);
  const supabase = createClient();
  const { data, error } = await supabase
    .from("order_notes")
    .select("*")
    .in("order_id", orderIds)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as OrderNoteRow[]).map(mapOrderNote);
}

/** Autor, nome e data são preenchidos pela base de dados. */
export async function addOrderNote(orderId: string, body: string): Promise<OrderNote> {
  if (isExampleMode()) return (await loadExample()).addOrderNote(orderId, body);
  const supabase = createClient();
  const { data, error } = await supabase
    .from("order_notes")
    .insert({ order_id: orderId, body: body.trim() })
    .select("*")
    .single();

  if (error) throw error;
  return mapOrderNote(data as OrderNoteRow);
}

/** Devolve false se a nota não foi apagada (não é tua e não és o dono). */
export async function deleteOrderNote(id: string): Promise<boolean> {
  if (isExampleMode()) return (await loadExample()).deleteOrderNote(id);
  const supabase = createClient();
  const { data, error } = await supabase.from("order_notes").delete().eq("id", id).select("id");
  if (error) throw error;
  return (data ?? []).length > 0;
}
