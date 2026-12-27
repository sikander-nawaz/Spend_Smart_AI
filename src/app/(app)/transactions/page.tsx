import Link from "next/link";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { TransactionList } from "@/components/transactions/transaction-list";
import { Alert, buttonClass, Card, inputClass, secondaryClass } from "@/components/ui";
import { ALL_CATEGORIES, CATEGORIES } from "@/lib/categories";
import { COLUMNS } from "@/lib/data";
import { monthRange, parseMonth, today } from "@/lib/dates";
import { requireUser } from "@/lib/supabase/server";
import type { Transaction } from "@/types";

const PAGE_SIZE = 25;

export default async function TransactionsPage({ searchParams }: PageProps<"/transactions">) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");

  // Only known values are used as filters.
  const type = one("type") === "income" || one("type") === "expense" ? (one("type") as "income" | "expense") : "";
  const category = ALL_CATEGORIES.includes(one("category")) ? one("category") : "";
  const month = one("month") ? parseMonth(one("month")) : "";
  const page = Math.max(1, Math.min(10_000, Number.parseInt(one("page"), 10) || 1));

  const { supabase, user } = await requireUser();
  let query = supabase.from("transactions").select(COLUMNS, { count: "exact" }).eq("user_id", user.id);
  if (type) query = query.eq("type", type);
  if (category) query = query.eq("category", category);
  if (month) {
    const { start, end } = monthRange(month);
    query = query.gte("transaction_date", start).lt("transaction_date", end);
  }
  const { data, error, count } = await query
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  // PGRST103: the requested page is past the end, e.g. after deleting the last row on it.
  if (error && error.code !== "PGRST103") throw new Error("Could not load transactions.");

  const items = (data ?? []) as Transaction[];
  const filtered = Boolean(type || category || month);
  const pageLink = (n: number) =>
    `/transactions?${new URLSearchParams({ type, category, month, page: String(n) })}`;
  const categories = type ? CATEGORIES[type] : ALL_CATEGORIES;

  return (
    <>
      <h1 className="text-2xl font-bold">Transactions</h1>
      {one("saved") && <Alert tone="success">Changes saved.</Alert>}
      <Card>
        <h2 className="mb-3 font-semibold">Add a transaction</h2>
        <TransactionForm defaultDate={today()} />
      </Card>
      <Card>
        <h2 className="mb-3 font-semibold">History</h2>
        <form key={`${type}|${category}|${month}`} action="/transactions" className="mb-2 grid gap-2 sm:grid-cols-4">
          <select name="type" aria-label="Filter by type" defaultValue={type} className={inputClass}>
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select name="category" aria-label="Filter by category" defaultValue={category} className={inputClass}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input type="month" name="month" aria-label="Filter by month" defaultValue={month} className={inputClass} />
          <div className="flex gap-2">
            <button className={`${buttonClass} flex-1`}>Filter</button>
            <Link href="/transactions" className={secondaryClass}>
              Clear
            </Link>
          </div>
        </form>
        {items.length ? (
          <TransactionList items={items} editable />
        ) : (
          <p className="py-6 text-center text-sm text-slate-600">
            {filtered
              ? "No transactions match these filters."
              : page > 1
                ? "Nothing on this page."
                : "No transactions yet. Use the form above to add your first one."}
          </p>
        )}
        <div className="flex justify-between pt-2">
          {page > 1 ? (
            <Link href={pageLink(page - 1)} className={secondaryClass}>
              Newer
            </Link>
          ) : (
            <span />
          )}
          {page * PAGE_SIZE < (count ?? 0) && (
            <Link href={pageLink(page + 1)} className={secondaryClass}>
              Older
            </Link>
          )}
        </div>
      </Card>
    </>
  );
}
