"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validations";
import type { z } from "zod";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";
import { Video, Loader2, ShieldCheck } from "lucide-react";

type FormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const pushToast = useUiStore((s) => s.pushToast);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [twoFactor, setTwoFactor] = useState<{ userId: string; devCode?: string } | null>(null);
  const [code, setCode] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: FormValues) {
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Login failed");
        return;
      }
      if (data.requiresTwoFactor) {
        setTwoFactor({ userId: data.userId, devCode: data.devCode });
        return;
      }
      await fetchUser();
      pushToast("Welcome back!", "success");
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function verifyTwoFactor() {
    if (!twoFactor) return;
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: twoFactor.userId, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Invalid code");
        return;
      }
      await fetchUser();
      pushToast("Welcome back!", "success");
      router.push("/");
      router.refresh();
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
          <h1 className="mt-4 text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm opacity-60">Sign in to continue to StreamVerse</p>
        </div>

        {!twoFactor ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-70">Email</label>
              <input
                {...register("email")}
                type="email"
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-semibold opacity-70">Password</label>
                <Link href="/forgot-password" className="text-xs text-violet-500 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                {...register("password")}
                type="password"
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                placeholder="••••••••"
              />
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            {serverError && <p className="text-sm text-red-500">{serverError}</p>}

            <button
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </button>

            <button
              type="button"
              onClick={() => pushToast("Configure GOOGLE_CLIENT_ID / SECRET to enable Google login", "info")}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--sv-border)] py-2.5 text-sm font-semibold transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              Continue with Google
            </button>

            <p className="text-center text-xs opacity-60">
              Demo login: <span className="font-mono">demo@streamverse.dev</span> /{" "}
              <span className="font-mono">password123</span>
            </p>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 text-xs">
              <ShieldCheck className="h-4 w-4 shrink-0 text-violet-400" />
              <span>
                Two-factor authentication is enabled. Demo mode: your code is{" "}
                <strong className="font-mono">{twoFactor.devCode}</strong> (no SMTP/SMS configured).
              </span>
            </div>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
              className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-center text-lg tracking-[0.5em] outline-none focus:border-violet-400"
              maxLength={6}
            />
            {serverError && <p className="text-sm text-red-500">{serverError}</p>}
            <button
              onClick={verifyTwoFactor}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Verify &amp; Sign in
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-sm opacity-70">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-violet-500 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
