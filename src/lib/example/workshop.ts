import type { Workshop } from "@/lib/workshop";

/** Quem está "com sessão iniciada" no exemplo: o dono da oficina. */
export const EXAMPLE_USER = { id: "exemplo-dono", name: "Manuel Ferreira" };

export const EXAMPLE_WORKSHOP: Workshop = {
  id: "exemplo",
  name: "Oficina Ferreira & Filhos",
  subscription_status: "active",
  trial_ends_at: "2099-12-31T00:00:00Z",
  current_period_end: null,
  is_demo: true,
  track_costs: true,
  calendar_enabled: true,
};
