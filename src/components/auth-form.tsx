"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState, type MouseEvent } from "react";
import { login, signup } from "@/app/actions/auth";
import type { FormState } from "@/types";
import { Mascot } from "./assistant/mascot";
import { Logo } from "./logo";
import { Alert, buttonClass, Field, inputClass } from "./ui";
import { PasswordInput } from "./ui/password-input";

const COPY = {
  login: {
    title: "Welcome back",
    text: "Log in to see where your money went.",
    panel: "Your rupees, clearly in view.",
    question: "New to SpendSmart?",
    other: "/signup",
    link: "Sign up",
  },
  signup: {
    title: "Create your account",
    text: "It takes less than a minute.",
    panel: "Start tracking today.",
    question: "Already have an account?",
    other: "/login",
    link: "Log in",
  },
};

export function AuthForm({ mode, notice }: { mode: "login" | "signup"; notice?: string }) {
  const isSignup = mode === "signup";
  const copy = COPY[mode];
  const [state, action, pending] = useActionState<FormState, FormData>(isSignup ? signup : login, {});
  const [leaving, setLeaving] = useState(false);
  const router = useRouter();

  // Turn the card away first; the next page turns its card into view.
  function flip(e: MouseEvent) {
    const newTab = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (newTab || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setLeaving(true);
    router.prefetch(copy.other);
    setTimeout(() => router.push(copy.other), 260);
  }

  return (
    <div className="aurora grid min-h-dvh place-items-center px-4 py-8">
      <main className="w-full max-w-4xl [perspective:1600px]">
        <div className={`${leaving ? "flip-out" : "flip-in"} grid overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-brand/20 md:grid-cols-2`}>
          <aside className="relative hidden flex-col justify-between bg-gradient-to-br from-ink via-[#232a6b] to-brand p-10 text-white md:flex">
            <Link href="/" className="flex items-center gap-3 font-display text-xl font-bold">
              <span className="rounded-2xl bg-white p-1.5">
                <Logo size={36} />
              </span>
              SpendSmart
            </Link>
            <div className="py-10">
              <p className="font-display text-4xl leading-tight font-bold">{copy.panel}</p>
              <svg viewBox="0 0 300 80" className="mt-6 w-full" aria-hidden>
                <path d="M4 68 62 46 104 58 170 26 214 38 294 8" pathLength={1} className="draw" fill="none" stroke="#7ef0cb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex items-center gap-3">
              <Mascot className="float size-14 shrink-0" />
              <p className="text-sm text-indigo-100">Tell the assistant what you spent and it adds the entry for you.</p>
            </div>
          </aside>

          <section className="p-6 sm:p-10">
            <Link href="/" className="mb-6 flex items-center justify-center gap-2 font-display text-xl font-bold md:hidden">
              <Logo size={44} /> SpendSmart
            </Link>
            <h1 className="text-3xl font-bold">{copy.title}</h1>
            <p className="mt-1 mb-6 text-sm text-slate-500">{copy.text}</p>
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
                <PasswordInput id="password" name="password" required minLength={isSignup ? 8 : undefined} maxLength={72} autoComplete={isSignup ? "new-password" : "current-password"} aria-invalid={!!state.fieldErrors?.password} />
              </Field>
              <button disabled={pending} className={`${buttonClass} w-full py-3`}>
                {pending ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-600">
              {copy.question}{" "}
              <Link href={copy.other} onClick={flip} className="font-semibold text-brand underline">
                {copy.link}
              </Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
