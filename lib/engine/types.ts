// Wire shapes of payment-engine-v2's /v2/portal/* routes
// (cmd/server/portal_handlers.go). Timestamps are HTTP dates
// ("Tue, 03 Nov 2026 11:42:00 GMT"); amounts are decimal strings.

export type TenantStatus = "pending_kyb" | "active" | "suspended" | "deleted";

export type Me = {
  id: string;
  name: string;
  status: TenantStatus;
  webhook_url?: string;
  created_at: string;
};

export type SessionStatus =
  | "screening"
  | "compliance_hold"
  | "rejected"
  | "pending"
  | "expired"
  | "deposit_detected"
  | "deposit_confirmed"
  | "settling"
  | "settled"
  | "settlement_failed"
  | "reversed"
  | "reversal_resolved";

export type DepositInstructions = {
  reservation_id: string;
  provider: string;
  crypto_asset: string;
  crypto_network: string;
  address: string;
  address_tag?: string;
  amount: string;
  expires_at?: string;
};

export type PaymentSession = {
  id: string;
  status: SessionStatus;
  fiat_currency: string;
  fiat_amount: string;
  crypto_asset: string;
  crypto_network: string;
  deposit_reservation_id?: string;
  deposit_instructions?: DepositInstructions;
  created_at: string;
};

export type SettlementStatus =
  | "pending_dispatch"
  | "dispatching"
  | "settling"
  | "settled"
  | "settlement_failed"
  | "awaiting_manual_payout"
  | "reversed"
  | "reversal_resolved";

export type Settlement = {
  id: string;
  session_id: string;
  tenant_id: string;
  status: SettlementStatus;
  crypto_asset: string;
  crypto_amount: string;
  fiat_currency: string;
  fiat_value: string;
  tenant_payable_amount: string;
  attempt_count: number;
  ops_paged: boolean;
  created_at: string;
};

export type Balance = { fiat_currency: string; tenant_payable: string };

export type DeliveryStatus = "pending_dispatch" | "delivered" | "dead_letter";

export type Delivery = {
  id: string;
  event_type: string;
  channel: string;
  destination: string;
  status: DeliveryStatus;
  attempt_count: number;
  last_error?: string;
  next_attempt_at: string;
  created_at: string;
};

export type ApiKey = {
  id: string;
  api_key: string;
  active: boolean;
  created_at: string;
  revoked_at?: string;
};

export type Corridor = {
  id: string;
  crypto_asset: string;
  crypto_network: string;
  fiat_currency: string;
  min_amount_fiat?: string;
  max_amount_fiat?: string;
  required_destination_fields?: string[];
  entitled: boolean;
  disabled_by_admin: boolean;
};

/** compliance.Case has no json tags, so its keys are Go field names. */
export type KybCase = {
  ID: string;
  Status: "approved" | "rejected" | "hold";
  DecisionReason: string | null;
  DeclaredCurrencies: string[] | null;
};
