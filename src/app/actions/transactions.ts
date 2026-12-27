"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { idSchema, transactionSchema } from "@/lib/validations";
import type { FormState } from "@/types";

const FIELDS = ["type", "amount", "category", "description", "transaction_date"] as const;

/** Creates a transaction, or updates the one named by the hidden "id" field. */
export async function saveTransaction(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const values = Object.fromEntries(FIELDS.map((f) => [f, String(form.get(f) ?? "")]));
  const parsed = transactionSchema.safeParse(values);
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const rawId = form.get("id");
  if (rawId === null) {
    const { error } = await supabase.from("transactions").insert({ ...parsed.data, user_id: user.id });
    if (error) return { values, error: "Could not save the transaction. Please try again." };
    revalidatePath("/", "layout");
    return { success: "Transaction added." };
  }

  const id = idSchema.safeParse(rawId);
  if (!id.success) return { values, error: "That transaction does not exist." };
  const { data, error } = await supabase
    .from("transactions")
    .update(parsed.data)
    .eq("id", id.data)
    .eq("user_id", user.id)
    .select("id");
  if (error) return { values, error: "Could not save the changes. Please try again." };
  if (!data.length) return { values, error: "That transaction does not exist." };
  revalidatePath("/", "layout");
  redirect("/transactions?saved=1");
}

export async function deleteTransaction(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = idSchema.safeParse(form.get("id"));
  if (!id.success) return { error: "That transaction does not exist." };
  const { data, error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id.data)
    .eq("user_id", user.id)
    .select("id");
  if (error || !data.length) return { error: "Could not delete the transaction." };
  revalidatePath("/", "layout");
  return { success: "Deleted." };
}
