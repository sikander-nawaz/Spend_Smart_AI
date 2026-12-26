import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Transaction } from "../types";
import { monthRange } from "./dates";

export const COLUMNS = "id, type, amount, category, description, transaction_date, added_by_ai";

/**
 * All of the user's transactions in a month. Reads in batches because Supabase
 * caps a single response (1000 rows by default), which would silently skew totals.
 */
export async function monthTransactions(
  supabase: SupabaseClient,
  userId: string,
  month: string,
): Promise<Transaction[]> {
  const { start, end } = monthRange(month);
  const rows: Transaction[] = [];
  for (;;) {
    const { data, error, count } = await supabase
      .from("transactions")
      .select(COLUMNS, { count: "exact" })
      .eq("user_id", userId)
      .gte("transaction_date", start)
      .lt("transaction_date", end)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + 999);
    if (error) throw new Error("Could not load transactions.");
    rows.push(...(data as Transaction[]));
    if (data.length === 0 || rows.length >= (count ?? 0)) return rows;
  }
}
