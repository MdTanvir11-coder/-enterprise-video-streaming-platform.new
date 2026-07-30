"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/validations";
import type { z } from "zod";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";
import { Video, Loader2 } from "lucide-react";

type FormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const pushToast = useUiStore((s) => s.pushToast);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: FormValues) {
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Registration failed");
        return;
      }
      await fetchUser();
      pushToast("Account created! Welcome to StreamVerse.", "success");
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
          <h1 className="mt-4 text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm opacity-60">Join StreamVerse and start creating today</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold opacity-70">Full name</label>
            <input
              {...register("name")}
              className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
              placeholder="Jane Doe"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold opacity-70">Channel handle</label>
            <div className="flex items-center rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4">
              <span className="text-sm opacity-50">@</span>
              <input
                {...register("handle")}
                className="w-full bg-transparent py-2.5 pl-1 text-sm outline-none"
                placeholder="janedoe"
              />
            </div>
            {errors.handle && <p className="mt-1 text-xs text-red-500">{errors.handle.message}</p>}
          </div>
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
            <label className="mb-1 block text-xs font-semibold opacity-70">Password</label>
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
            Create account
          </button>
        </form>

        <p className="mt-6 text-center text-sm opacity-70">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-violet-500 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
