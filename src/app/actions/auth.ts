"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema } from "@/lib/validations";
import type { FormState } from "@/types";

const text = (form: FormData, key: string) => String(form.get(key) ?? "");

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email").trim() };
  const parsed = loginSchema.safeParse({ ...values, password: text(form, "password") });
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      values,
      error:
        error.code === "email_not_confirmed"
          ? "Please confirm your email first. Check your inbox."
          : error.code === "invalid_credentials"
            ? "Incorrect email or password."
            : "Could not log in right now. Please try again.",
    };
  }
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(_prev: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email").trim(), display_name: text(form, "display_name") };
  const parsed = signupSchema.safeParse({ ...values, password: text(form, "password") });
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const { email, password, display_name } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback`,
    },
  });
  if (error) {
    return {
      values,
      error:
        error.code === "user_already_exists"
          ? "An account with this email already exists. Try logging in."
          : error.code === "weak_password"
            ? "That password is too weak. Try a longer one."
            : error.status === 429
              ? "Too many attempts. Please wait a few minutes."
              : "Could not create the account. Please try again.",
    };
  }
  if (!data.session) {
    return { success: "Check your email and click the confirmation link, then log in." };
  }
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
