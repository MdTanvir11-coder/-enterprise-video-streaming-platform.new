"use client";

import { useState } from "react";
import Link from "next/link";
import { Video, Loader2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setSent(data.devResetToken || "sent");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="glass w-full max-w-md rounded-3xl p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400">
            <Video className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Forgot password</h1>
          <p className="mt-1 text-sm opacity-60">We'll send you a reset link</p>
        </div>

        {!sent ? (
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-70">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                placeholder="you@example.com"
              />
            </div>
            <button
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Send reset link
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <Mail className="h-6 w-6" />
            </div>
            <p className="text-sm opacity-70">
              If an account exists for that email, a reset link has been sent (check server console — no SMTP
              configured).
            </p>
            {sent !== "sent" && (
              <Link
                href={`/reset-password?token=${sent}`}
                className="inline-block rounded-xl bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-500 hover:bg-violet-500/20"
              >
                Dev shortcut: Reset password now
              </Link>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-sm opacity-70">
          <Link href="/login" className="font-semibold text-violet-500 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
