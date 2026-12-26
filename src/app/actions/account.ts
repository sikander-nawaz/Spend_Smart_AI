"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { emailSchema, nameSchema, passwordSchema } from "@/lib/validations";
import type { FormState } from "@/types";

const text = (form: FormData, key: string) => String(form.get(key) ?? "");

export async function updateName(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const values = { display_name: text(form, "display_name") };
  const parsed = nameSchema.safeParse(values);
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const { data, error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id).select("id");
  if (error || !data.length) return { values, error: "Could not update your name. Please try again." };
  revalidatePath("/", "layout");
  return { values: parsed.data, success: "Name updated." };
}

/** Sensitive changes ask for the current password, so an unattended session is not enough. */
async function confirmPassword(password: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.auth.signInWithPassword({ email: user.email!, password });
  const problem = !error
    ? null
    : error.code === "invalid_credentials"
      ? "Your current password is incorrect."
      : "Could not check your password. Please try again shortly.";
  return { supabase, user, problem };
}

export async function updateEmail(_prev: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email").trim() };
  const parsed = emailSchema.safeParse({ ...values, current_password: text(form, "current_password") });
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const { supabase, user, problem } = await confirmPassword(parsed.data.current_password);
  if (problem) return { values, error: problem };
  const email = parsed.data.email.toLowerCase();
  if (email === user.email?.toLowerCase()) return { values, error: "That is already your email." };

  const { data, error } = await supabase.auth.updateUser(
    { email },
    { emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback` },
  );
  if (error) {
    const messages: Record<string, string> = {
      email_exists: "That email is already used by another account.",
      email_address_not_authorized:
        "Supabase's test mail service cannot send to this address. Set up your own SMTP in Supabase.",
      over_email_send_rate_limit: "Too many emails sent. Please try again later.",
    };
    return { values, error: messages[error.code ?? ""] ?? "Could not change your email." };
  }
  revalidatePath("/", "layout");
  // The address only changes once confirmed, unless the project skips confirmation.
  return data.user.email?.toLowerCase() === email
    ? { values: { email: "" }, success: "Email updated. Use it next time you log in." }
    : { values: { email: "" }, success: "Check your old and new inboxes and confirm the change." };
}

export async function updatePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = passwordSchema.safeParse({
    current_password: text(form, "current_password"),
    password: text(form, "password"),
    confirm_password: text(form, "confirm_password"),
  });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const { supabase, problem } = await confirmPassword(parsed.data.current_password);
  if (problem) return { error: problem };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return {
      error:
        error.code === "same_password"
          ? "Choose a password you are not using now."
          : error.code === "weak_password"
            ? "That password is too weak. Try a longer one."
            : "Could not change your password. Please try again.",
    };
  }
  return { success: "Password changed." };
}
