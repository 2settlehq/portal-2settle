import type { Tone } from "./format";

// Demo data. All names and amounts are fictional.

export type PaymentStage = "wait" | "prog" | "done" | "att";

export type PaymentStatus =
  | "Awaiting deposit"
  | "Deposit detected"
  | "Under review"
  | "Paying out"
  | "Payout failed"
  | "Settled"
  | "Expired";

export type EventState = "ok" | "now" | "bad" | "todo";

export type PaymentEvent = { label: string; at?: string; state: EventState };

export type Payment = {
  id: string;
  fullId: string;
  status: PaymentStatus;
  asset: "USDT" | "USDC";
  network: "TRON" | "Base";
  /** Fiat value of the payment in naira. */
  amount: number;
  /** Crypto actually received. Null until a deposit is seen. */
  received: number | null;
  createdAgo: string;
  createdAt: string;
  settlementId: string | null;
  events: PaymentEvent[];
};

/** Rate used by the demo data, in naira per stablecoin unit. */
export const DEMO_RATE = 1540;
export const FEE_RATE = 0.01;

export const STATUS_TONE: Record<PaymentStatus, Tone> = {
  "Awaiting deposit": "",
  "Deposit detected": "info",
  "Under review": "warn",
  "Paying out": "info",
  "Payout failed": "bad",
  Settled: "ok",
  Expired: "",
};

export const STATUS_STAGE: Record<PaymentStatus, PaymentStage> = {
  "Awaiting deposit": "wait",
  "Deposit detected": "prog",
  "Paying out": "prog",
  "Under review": "att",
  "Payout failed": "att",
  Settled: "done",
  Expired: "done",
};

export const STAGE_TABS: { id: PaymentStage | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "wait", label: "Awaiting deposit" },
  { id: "prog", label: "In progress" },
  { id: "done", label: "Finished" },
  { id: "att", label: "Needs attention" },
];

/** Total payments on the account, beyond the demo rows shown. */
export const TOTAL_PAYMENTS = 141;

export const PAYMENTS: Payment[] = [
  {
    id: "8f2a91c4",
    fullId: "8f2a91c4-77e0-4b1c-9d2a-5e61f0a3c812",
    status: "Settled",
    asset: "USDT",
    network: "TRON",
    amount: 1_540_000,
    received: 1000,
    createdAgo: "2 min ago",
    createdAt: "Nov 3, 11:42 AM",
    settlementId: "st_71c0e9a2",
    events: [
      { label: "Created", at: "11:42 AM", state: "ok" },
      { label: "Deposit detected", at: "11:47 AM", state: "ok" },
      { label: "Confirmed", at: "11:49 AM", state: "ok" },
      { label: "Paying out", at: "11:49 AM", state: "ok" },
      { label: "Settled", at: "11:50 AM", state: "ok" },
    ],
  },
  {
    id: "3bd07e12",
    fullId: "3bd07e12-1a94-4c07-8b3e-90d2f71c6a45",
    status: "Paying out",
    asset: "USDT",
    network: "TRON",
    amount: 770_000,
    received: 500,
    createdAgo: "9 min ago",
    createdAt: "Nov 3, 11:35 AM",
    settlementId: "st_4e8b12d0",
    events: [
      { label: "Created", at: "11:35 AM", state: "ok" },
      { label: "Deposit detected", at: "11:38 AM", state: "ok" },
      { label: "Confirmed", at: "11:40 AM", state: "ok" },
      { label: "Paying out", at: "11:40 AM", state: "now" },
      { label: "Settled", state: "todo" },
    ],
  },
  {
    id: "c41e66a0",
    fullId: "c41e66a0-5f3d-4e2a-a71b-2c8e94d0b736",
    status: "Awaiting deposit",
    asset: "USDC",
    network: "Base",
    amount: 3_080_000,
    received: null,
    createdAgo: "21 min ago",
    createdAt: "Nov 3, 11:23 AM",
    settlementId: null,
    events: [
      { label: "Created", at: "11:23 AM", state: "ok" },
      { label: "Deposit detected", state: "now" },
      { label: "Confirmed", state: "todo" },
      { label: "Paying out", state: "todo" },
      { label: "Settled", state: "todo" },
    ],
  },
  {
    id: "5a10d9be",
    fullId: "5a10d9be-c28e-4a6f-93d1-7be045f2a918",
    status: "Deposit detected",
    asset: "USDT",
    network: "TRON",
    amount: 308_000,
    received: 200,
    createdAgo: "34 min ago",
    createdAt: "Nov 3, 11:10 AM",
    settlementId: null,
    events: [
      { label: "Created", at: "11:10 AM", state: "ok" },
      { label: "Deposit detected", at: "11:31 AM", state: "ok" },
      { label: "Confirmed", state: "now" },
      { label: "Paying out", state: "todo" },
      { label: "Settled", state: "todo" },
    ],
  },
  {
    id: "90ac2f7d",
    fullId: "90ac2f7d-36b1-4d8e-b5a0-e14c7f29d063",
    status: "Payout failed",
    asset: "USDT",
    network: "TRON",
    amount: 154_000,
    received: 100,
    createdAgo: "1 hr ago",
    createdAt: "Nov 3, 10:44 AM",
    settlementId: "st_a93f07c6",
    events: [
      { label: "Created", at: "10:44 AM", state: "ok" },
      { label: "Deposit detected", at: "10:47 AM", state: "ok" },
      { label: "Confirmed", at: "10:49 AM", state: "ok" },
      { label: "Paying out", at: "10:49 AM", state: "ok" },
      { label: "Payout failed", at: "11:02 AM", state: "bad" },
    ],
  },
  {
    id: "e7715b3c",
    fullId: "e7715b3c-9d40-4f15-8c6b-a3e2d18f5c07",
    status: "Under review",
    asset: "USDC",
    network: "Base",
    amount: 462_000,
    received: 300,
    createdAgo: "3 hr ago",
    createdAt: "Nov 3, 8:44 AM",
    settlementId: null,
    events: [
      { label: "Created", at: "8:44 AM", state: "ok" },
      { label: "Deposit detected", at: "8:51 AM", state: "ok" },
      { label: "Under review", at: "8:52 AM", state: "now" },
      { label: "Paying out", state: "todo" },
      { label: "Settled", state: "todo" },
    ],
  },
  {
    id: "1c7fe204",
    fullId: "1c7fe204-e85a-4b39-9f72-6d0c3a1b84e5",
    status: "Settled",
    asset: "USDC",
    network: "Base",
    amount: 924_000,
    received: 600,
    createdAgo: "5 hr ago",
    createdAt: "Nov 3, 6:44 AM",
    settlementId: "st_0d62be41",
    events: [
      { label: "Created", at: "6:44 AM", state: "ok" },
      { label: "Deposit detected", at: "6:50 AM", state: "ok" },
      { label: "Confirmed", at: "6:51 AM", state: "ok" },
      { label: "Paying out", at: "6:51 AM", state: "ok" },
      { label: "Settled", at: "6:53 AM", state: "ok" },
    ],
  },
  {
    id: "b26d0a93",
    fullId: "b26d0a93-47fc-4e81-a0d5-f9b2c63e7a14",
    status: "Expired",
    asset: "USDT",
    network: "TRON",
    amount: 231_000,
    received: null,
    createdAgo: "Yesterday",
    createdAt: "Nov 2, 4:15 PM",
    settlementId: null,
    events: [
      { label: "Created", at: "4:15 PM", state: "ok" },
      { label: "Expired", at: "5:15 PM", state: "bad" },
    ],
  },
];

export function getPayment(id: string) {
  return PAYMENTS.find((p) => p.id === id) ?? null;
}

export function route(p: Pick<Payment, "asset" | "network">) {
  return `${p.asset} on ${p.network} → NGN`;
}
