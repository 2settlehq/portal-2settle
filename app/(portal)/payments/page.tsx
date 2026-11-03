import type { Metadata } from "next";
import { PaymentsList } from "./payments-list";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <>
      <div className="head">
        <div>
          <h1>Payments</h1>
          <p className="sub">Every crypto collection and where it stands.</p>
        </div>
        <a className="btn" href="#docs">Create with the API</a>
      </div>
      <PaymentsList />
    </>
  );
}
