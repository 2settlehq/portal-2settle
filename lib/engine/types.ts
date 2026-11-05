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

export type KybStatus = "approved" | "rejected" | "hold";

/**
 * All a tenant sees of its KYB case (POST/GET /portal/kyb). The engine
 * deliberately leaves out the findings and the submitted data.
 */
export type KybCase = { id: string; status: KybStatus };

// Admin (/admin/*) --------------------------------------------------------

/**
 * A held KYB case from GET /admin/compliance/holds. compliance.Case has no
 * json tags, so its keys are Go field names and times are RFC 3339.
 * SubmittedData has the director BVN masked to its last four digits.
 */
export type AdminKybCase = {
  ID: string;
  CaseType: "kyb";
  ReferenceID: string;
  Status: KybStatus;
  ProviderName: string | null;
  DecisionReason: string | null;
  SubmittedData: Record<string, unknown> | null;
  CreatedAt: string;
  DeclaredCurrencies: string[] | null;
};

export type ProviderType = "collection" | "settlement" | "compliance";

/** GET /admin/providers: the names a corridor may bind, by type. */
export type AdminProviders = Record<ProviderType, { name: string; enabled: boolean }[]>;

/** GET /admin/corridors (paginated) and /admin/corridors/{id}. */
export type AdminCorridor = {
  id: string;
  crypto_asset: string;
  crypto_network: string;
  fiat_currency: string;
  active: boolean;
  min_amount_fiat?: string;
  max_amount_fiat?: string;
  travel_rule_threshold_fiat?: string;
  travel_rule_window_seconds: number;
  compliance_hold_timeout_seconds: number;
  required_destination_fields?: string[];
  /**
   * GET /admin/corridors/{id} only. Once true the corridor can't be deleted
   * or moved to another network.
   */
  has_payment_history?: boolean;
  /** Active bindings only, by type then priority. Absent from engines built before this field existed. */
  providers?: { id: string; type: ProviderType; name: string; priority: number; active: boolean }[];
};

/** Supported crypto catalog (GET /admin/crypto). Codes are uppercase and never change. */
export type CryptoNetwork = { code: string; name: string; active: boolean; created_at: string; updated_at: string };
export type CryptoAsset = { code: string; name: string; active: boolean; networks: string[]; created_at: string; updated_at: string };
export type CryptoCatalog = { networks: CryptoNetwork[]; assets: CryptoAsset[] };

/**
 * GET /admin/payout-currencies: the currencies a corridor may pay out in,
 * i.e. those with KYB requirements on the engine.
 */
export type PayoutCurrency = { code: string; jurisdiction: string; required_fields: string[] };

export type Paginated<T> = { items: T[]; limit: number; offset: number; total: number };

/** GET /admin/tenants/{id}. */
export type AdminTenant = { id: string; name: string; status: TenantStatus; created_at: string };
