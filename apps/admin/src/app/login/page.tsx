"use client";

import { useActionState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { adminLoginAction, type AdminLoginState } from "./actions";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<AdminLoginState, FormData>(adminLoginAction, undefined);

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-ink">FormVanta Admin</h1>
            <p className="text-xs font-medium text-muted">Platform Operations &amp; Governance</p>
          </div>
        </div>

        <form action={action} className="mt-7 space-y-4">
          {state?.error && (
            <div className="rounded-lg border border-rose/30 bg-rose/5 px-4 py-3 text-sm font-medium text-rose">{state.error}</div>
          )}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink-soft">
              Admin Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="admin@formvanta.com"
              className="h-11 w-full rounded-lg border border-line px-3.5 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink-soft">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="h-11 w-full rounded-lg border border-line px-3.5 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-white transition hover:bg-primary-dark disabled:opacity-60"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Sign in to Admin Portal
          </button>
        </form>
      </div>
    </div>
  );
}
