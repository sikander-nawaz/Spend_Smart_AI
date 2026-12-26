"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup } from "@/app/actions/auth";
import type { FormState } from "@/types";
import { Logo } from "./logo";
import { Alert, buttonClass, Card, Field, inputClass } from "./ui";

export function AuthForm({ mode, notice }: { mode: "login" | "signup"; notice?: string }) {
  const isSignup = mode === "signup";
  const [state, action, pending] = useActionState<FormState, FormData>(isSignup ? signup : login, {});

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <Link href="/" className="mb-6 flex flex-col items-center gap-2 text-xl font-bold text-emerald-800">
        <Logo size={72} />
        SpendSmart
      </Link>
      <Card>
        <h1 className="mb-4 text-lg font-semibold">{isSignup ? "Create your account" : "Log in"}</h1>
        <form action={action} className="space-y-4">
          {notice && !state.error && <Alert tone="success">{notice}</Alert>}
          {state.error && <Alert tone="error">{state.error}</Alert>}
          {state.success && <Alert tone="success">{state.success}</Alert>}
          {isSignup && (
            <Field label="Name (optional)" name="display_name" error={state.fieldErrors?.display_name}>
              <input id="display_name" name="display_name" autoComplete="name" maxLength={60} defaultValue={state.values?.display_name} className={inputClass} />
            </Field>
          )}
          <Field label="Email" name="email" error={state.fieldErrors?.email}>
            <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} aria-invalid={!!state.fieldErrors?.email} className={inputClass} />
          </Field>
          <Field label="Password" name="password" error={state.fieldErrors?.password}>
            <input id="password" name="password" type="password" required minLength={isSignup ? 8 : undefined} maxLength={72} autoComplete={isSignup ? "new-password" : "current-password"} aria-invalid={!!state.fieldErrors?.password} className={inputClass} />
          </Field>
          <button disabled={pending} className={`${buttonClass} w-full`}>
            {pending ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-600">
          {isSignup ? "Already have an account? " : "New to SpendSmart? "}
          <Link href={isSignup ? "/login" : "/signup"} className="font-medium text-emerald-700 underline">
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </Card>
    </main>
  );
}
