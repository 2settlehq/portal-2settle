import type { Tone } from "./format";

// Demo data. All names and amounts are fictional.

export type Settlement = {
  id: string;
  paymentId: string;
  status: "Settled" | "Processing" | "Failed" | "Reversed";
  tone: Tone;
  crypto: string;
  fiat: string;
  fee: string;
  payable: string;
  attempts: number;
  when: string;
  note: string;
};

const PAID = "Paid and recorded. Nothing for you to do.";

export const SETTLEMENTS: Settlement[] = [
  { id: "st_71c0e9a2", paymentId: "8f2a91c4", status: "Settled", tone: "ok", crypto: "1,000 USDT", fiat: "₦1,540,000", fee: "₦15,400", payable: "₦1,524,600", attempts: 1, when: "2 min ago", note: PAID },
  { id: "st_4e8b12d0", paymentId: "3bd07e12", status: "Processing", tone: "info", crypto: "500 USDT", fiat: "₦770,000", fee: "₦7,700", payable: "₦762,300", attempts: 1, when: "9 min ago", note: "We are sending this payout and will update it as soon as it is confirmed." },
  { id: "st_a93f07c6", paymentId: "90ac2f7d", status: "Failed", tone: "bad", crypto: "100 USDT", fiat: "₦154,000", fee: "₦1,540", payable: "₦152,460", attempts: 3, when: "1 hr ago", note: "This payout did not go through after 3 attempts. Our team has been alerted and will follow up." },
  { id: "st_0d62be41", paymentId: "1c7fe204", status: "Settled", tone: "ok", crypto: "600 USDC", fiat: "₦924,000", fee: "₦9,240", payable: "₦914,760", attempts: 1, when: "5 hr ago", note: PAID },
  { id: "st_c58a7713", paymentId: "6ea4d210", status: "Reversed", tone: "warn", crypto: "200 USDT", fiat: "₦308,000", fee: "₦3,080", payable: "₦304,920", attempts: 2, when: "Yesterday", note: "The bank returned this payout after it was sent. Our team is resolving it." },
  { id: "st_29f1d0ab", paymentId: "d03b77e9", status: "Settled", tone: "ok", crypto: "1,500 USDT", fiat: "₦2,310,000", fee: "₦23,100", payable: "₦2,286,900", attempts: 1, when: "Yesterday", note: PAID },
];

export const DEFAULT_SETTLEMENT = "st_4e8b12d0";
