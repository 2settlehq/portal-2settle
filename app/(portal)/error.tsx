"use client";

export default function PortalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="card stack" role="alert">
      <h2>Something went wrong loading this page</h2>
      <p className="sub">
        {process.env.NODE_ENV === "development" ? error.message : "The payment engine did not respond as expected. Try again in a moment."}
      </p>
      <div>
        <button className="btn" type="button" onClick={reset}>Try again</button>
      </div>
    </section>
  );
}
