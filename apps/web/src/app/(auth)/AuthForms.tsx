"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldError, Input, Label } from "@/components/ui/Primitives";
import { loginAction, registerAction, type AuthState } from "./actions";

export function LoginForm({ next, oauthError }: { next?: string; oauthError?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, undefined);
  const error = state?.error ?? oauthError;
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      {error && <div className="rounded-lg border border-rose/30 bg-rose/5 px-4 py-3 text-sm font-medium text-rose">{error}</div>}
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" defaultValue={state?.values?.email} required />
        <FieldError message={state?.fieldErrors?.email} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
        <FieldError message={state?.fieldErrors?.password} />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Log in
      </Button>
      <p className="text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Sign up for free
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(registerAction, undefined);
  return (
    <form action={action} className="space-y-5" noValidate>
      {state?.error && <div className="rounded-lg border border-rose/30 bg-rose/5 px-4 py-3 text-sm font-medium text-rose">{state.error}</div>}
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" autoComplete="name" placeholder="Jane Doe" defaultValue={state?.values?.name} required />
        <FieldError message={state?.fieldErrors?.name} />
      </div>
      <div>
        <Label htmlFor="email">Work email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" defaultValue={state?.values?.email} required />
        <FieldError message={state?.fieldErrors?.email} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters with a number" required />
        <FieldError message={state?.fieldErrors?.password} />
      </div>
      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Create free account
      </Button>
      <p className="text-center text-xs text-muted">By signing up you agree to our Terms of Service and Privacy Policy.</p>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
