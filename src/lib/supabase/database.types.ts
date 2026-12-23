export type OrderStatusDb =
  | "waiting"
  | "in_progress"
  | "done"
  | "delivered";

export type SubscriptionStatusDb =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled";

export type WorkshopRow = {
  id: string;
  name: string;
  phone: string | null;
  nif: string | null;
  customer_seq: number;
  subscription_status: SubscriptionStatusDb;
  trial_ends_at: string;
  current_period_end: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  terms_version: string | null;
  terms_accepted_at: string | null;
  is_demo: boolean;
  /** A oficina regista o custo das peças (margem). */
  track_costs: boolean;
  /** Menu Marcações visível (só o admin altera). */
  calendar_enabled: boolean;
  /** Ecrã "Subscrição" (pagamento na app) visível ao dono (só o admin altera). */
  checkout_enabled: boolean;
  /** Plano da subscrição Stripe (escrito pelo webhook). */
  billing_interval: "month" | "year" | null;
  /** Cancelamento pedido no portal Stripe; ativa até current_period_end. */
  cancel_at_period_end: boolean;
  admin_notes: string;
  created_at: string;
};

export type WorkshopMemberRow = {
  workshop_id: string;
  user_id: string;
  role: "owner" | "member";
};

export type CustomerRow = {
  id: string;
  workshop_id: string;
  slug: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type VehicleRow = {
  id: string;
  workshop_id: string;
  customer_id: string;
  plate: string;
  make: string;
  model: string;
  year: number | null;
  created_at: string;
  updated_at: string;
};

export type ServiceOrderRow = {
  id: string;
  workshop_id: string;
  customer_id: string;
  vehicle_id: string;
  status: OrderStatusDb;
  description: string;
  notes: string;
  paid: boolean;
  created_at: string;
  updated_at: string;
  /** Podem faltar se a migração de entrada/saída ainda não foi aplicada. */
  checked_in_at?: string | null;
  checked_out_at?: string | null;
  /** Chegada prevista: "AAAA-MM-DD" e "HH:MM:SS". Podem faltar antes da migração das marcações. */
  expected_on?: string | null;
  expected_time?: string | null;
  service_order_items?: ServiceOrderItemRow[];
};

export type ServiceOrderItemRow = {
  id: string;
  workshop_id: string;
  order_id: string;
  position: number;
  description: string;
  quantity: number;
  unit_price: number;
  unit_cost: number | null;
  created_at: string;
};

export type OrderNoteRow = {
  id: string;
  workshop_id: string;
  order_id: string;
  body: string;
  author_id: string | null;
  author_name: string;
  created_at: string;
};

export type AppointmentStatusDb = "scheduled" | "canceled" | "no_show";

export type AppointmentRow = {
  id: string;
  workshop_id: string;
  service_type: string;
  customer_name: string;
  phone: string;
  plate: string;
  customer_id: string | null;
  vehicle_id: string | null;
  /** "AAAA-MM-DD" (hora de parede, sem fuso). */
  day: string;
  /** "HH:MM:SS" ou null (sem hora). */
  start_time: string | null;
  end_time: string | null;
  status: AppointmentStatusDb;
  notes: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
