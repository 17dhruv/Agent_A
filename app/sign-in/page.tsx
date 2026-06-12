"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function SignInPage() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/customer/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name })
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error || "Could not sign in. Check the number and try again.");
        return;
      }
      window.location.href = "/dashboard";
    } catch {
      setError("Could not reach the sign-in service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <section className="section auth-section">
        <div className="auth-copy reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Customer Sign In</p>
          <h1>See your salon visits, details, and upcoming appointments.</h1>
          <p className="lead">Use the same mobile number shared while booking to view appointment history, upcoming visits, and customer details.</p>
          <Link className="text-link" href="/">
            Return to home
          </Link>
        </div>

        <form className="auth-card reveal-on-scroll" data-reveal="card" onSubmit={onSubmit}>
          <label>
            <span>Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" disabled={loading} />
          </label>
          <label>
            <span>Mobile number</span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="9876543210" inputMode="tel" required disabled={loading} />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="button primary" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
