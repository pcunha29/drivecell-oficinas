"use client";

import { useEffect, useState } from "react";
import { History, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { addOrderNote, deleteOrderNote, fetchOrderNotes } from "@/lib/repositories/order-notes";
import { formatDayTime } from "@/lib/vehicle-history";
import { useCanWrite, useIsOwner } from "@/stores/workshop-store";
import type { OrderNote } from "@/types";

type OrderWorkLogProps = {
  orderId: string;
};

/**
 * Registo de trabalho da ordem: o que se foi fazendo ao carro, com dia, hora e quem
 * escreveu. Quem pega no carro a seguir lê aqui onde o colega parou.
 */
export function OrderWorkLog({ orderId }: OrderWorkLogProps) {
  const canWrite = useCanWrite();
  const isOwner = useIsOwner();
  const [notes, setNotes] = useState<OrderNote[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (active) setUserId(data.session?.user.id ?? null);
      });
    fetchOrderNotes([orderId])
      .then((rows) => {
        if (!active) return;
        setNotes(rows);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const add = async () => {
    const body = draft.trim();
    if (!body || saving) return;
    setSaving(true);
    setError(null);
    try {
      const note = await addOrderNote(orderId, body);
      setNotes((list) => [...list, note]);
      setDraft("");
    } catch {
      setError("Não foi possível guardar a nota. Tenta outra vez.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setError(null);
    try {
      const deleted = await deleteOrderNote(id);
      if (deleted) setNotes((list) => list.filter((n) => n.id !== id));
      else setError("Só quem escreveu a nota, ou o dono da oficina, a pode apagar.");
    } catch {
      setError("Não foi possível apagar a nota.");
    }
  };

  return (
    <section className="grid gap-3 rounded-lg border border-border bg-muted/30 p-3" aria-labelledby={`log-${orderId}`}>
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-muted-foreground" aria-hidden />
        <h3 id={`log-${orderId}`} className="text-sm font-semibold">
          Registo de trabalho
        </h3>
      </div>

      {status === "loading" && <p className="text-sm text-muted-foreground">A carregar…</p>}
      {status === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">Não foi possível carregar o registo.</p>
      )}
      {status === "ready" && notes.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Ainda sem notas. Escreve o que fizeste e o que falta, para quem pegar no carro a seguir.
        </p>
      )}
      {notes.length > 0 && (
        <ol className="grid gap-2">
          {notes.map((note) => {
            const canDelete = canWrite && (isOwner || (userId !== null && note.authorId === userId));
            return (
              <li key={note.id} className="rounded-md border border-border bg-background px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{note.authorName}</span>
                    {" · "}
                    <time dateTime={note.createdAt}>{formatDayTime(note.createdAt)}</time>
                  </p>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void remove(note.id)}
                      className="-m-2 rounded p-2 text-muted-foreground hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="Apagar nota"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{note.body}</p>
              </li>
            );
          })}
        </ol>
      )}

      {canWrite && (
        <div className="grid gap-2">
          <label htmlFor={`log-input-${orderId}`} className="sr-only">
            Nova nota
          </label>
          <textarea
            id={`log-input-${orderId}`}
            rows={2}
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void add();
              }
            }}
            placeholder="Ex.: Pastilhas trocadas. Discos no limite, avisar o cliente na próxima."
            className="flex min-h-[64px] w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">Fica com o teu nome, o dia e a hora.</p>
            <Button type="button" size="sm" onClick={() => void add()} disabled={!draft.trim() || saving}>
              {saving ? "A guardar…" : "Adicionar nota"}
            </Button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </section>
  );
}
