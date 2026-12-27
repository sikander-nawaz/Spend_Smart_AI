"use client";

import { KeyRound, Mail, UserRound } from "lucide-react";
import { useActionState, useState, type ReactNode } from "react";
import { updateEmail, updateName, updatePassword } from "@/app/actions/account";
import type { FormState } from "@/types";
import { Alert, buttonClass, Card, Field, inputClass } from "../ui";
import { PasswordInput } from "../ui/password-input";

function Section({
  icon: Icon,
  title,
  text,
  state,
  action,
  pending,
  button,
  children,
}: {
  icon: typeof Mail;
  title: string;
  text: string;
  state: FormState;
  action: (form: FormData) => void;
  pending: boolean;
  button: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-slate-500">{text}</p>
        </div>
      </div>
      <form action={action} className="space-y-4">
        {state.error && <Alert tone="error">{state.error}</Alert>}
        {state.success && <Alert tone="success">{state.success}</Alert>}
        {children}
        <button disabled={pending} className={buttonClass}>
          {pending ? "Saving…" : button}
        </button>
      </form>
    </Card>
  );
}

function Input({
  label,
  name,
  errors,
  id = name,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; errors: FormState["fieldErrors"] }) {
  return (
    <Field label={label} name={id} error={errors?.[name]}>
      {props.type === "password" ? (
        <PasswordInput id={id} name={name} required aria-invalid={!!errors?.[name]} {...props} />
      ) : (
        <input id={id} name={name} required aria-invalid={!!errors?.[name]} className={inputClass} {...props} />
      )}
    </Field>
  );
}

export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateName, {});
  const [value, setValue] = useState(name);
  return (
    <Section icon={UserRound} title="Your name" text="Shown on your profile." state={state} action={action} pending={pending} button="Save name">
      <Input label="Display name" name="display_name" autoComplete="name" maxLength={60} value={value} onChange={(e) => setValue(e.target.value)} errors={state.fieldErrors} />
    </Section>
  );
}

export function EmailForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updateEmail, {});
  return (
    <Section icon={Mail} title="Email address" text="You log in with this address." state={state} action={action} pending={pending} button="Change email">
      <Input label="New email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} errors={state.fieldErrors} />
      <Input label="Current password" name="current_password" id="email_password" type="password" autoComplete="current-password" errors={state.fieldErrors} />
    </Section>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <Section icon={KeyRound} title="Password" text="Use at least 8 characters." state={state} action={action} pending={pending} button="Change password">
      <Input label="Current password" name="current_password" type="password" autoComplete="current-password" errors={state.fieldErrors} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="New password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} errors={state.fieldErrors} />
        <Input label="Repeat new password" name="confirm_password" type="password" autoComplete="new-password" minLength={8} maxLength={72} errors={state.fieldErrors} />
      </div>
    </Section>
  );
}
