import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { BalanceLine } from "@/components/dashboard/balance-line";
import { CountUp } from "@/components/dashboard/count-up";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { MonthPicker } from "@/components/layout/month-picker";
import { TransactionList } from "@/components/transactions/transaction-list";
import { buttonClass, Card } from "@/components/ui";
import { runningBalance, summarize } from "@/lib/calculations/summary";
import { monthTransactions } from "@/lib/data";
import { monthLabel, parseMonth } from "@/lib/dates";
import { requireUser } from "@/lib/supabase/server";

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const month = parseMonth((await searchParams).month);
  const { supabase, user } = await requireUser();
  const rows = await monthTransactions(supabase, user.id, month);
  const summary = summarize(rows);
  const flows = [
    { label: "Income", value: summary.income, icon: TrendingUp, style: "bg-emerald-100 text-emerald-700" },
    { label: "Expenses", value: summary.expenses, icon: TrendingDown, style: "bg-rose-100 text-rose-700" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{monthLabel(month)}</h1>
        <MonthPicker month={month} path="/dashboard" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <section className="lift rounded-3xl bg-gradient-to-br from-ink via-[#232a6b] to-brand p-6 text-white shadow-xl shadow-brand/30 sm:col-span-2">
          <h2 className="flex items-center gap-2 text-sm text-indigo-100">
            <Wallet className="size-4" aria-hidden /> Balance
          </h2>
          <p className="mt-2 font-display text-4xl font-bold break-words tabular-nums"><CountUp value={summary.balance} /></p>
          <p className="mt-1 text-sm text-indigo-100">
            {summary.balance < 0 ? "You spent more than you earned." : `${summary.count} transaction${summary.count === 1 ? "" : "s"} this month`}
          </p>
          <BalanceLine points={runningBalance(rows)} />
        </section>
        {flows.map(({ label, value, icon: Icon, style }) => (
          <Card key={label} className="lift">
            <span className={`grid size-9 place-items-center rounded-xl ${style}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <h2 className="mt-3 text-sm text-slate-500">{label}</h2>
            <p className="font-display text-xl font-bold break-words tabular-nums"><CountUp value={value} /></p>
          </Card>
        ))}
      </div>
      {rows.length === 0 ? (
        <Card className="text-center">
          <h2 className="font-semibold">No transactions in this month</h2>
          <p className="mt-1 mb-4 text-sm text-slate-600">
            Add an income or expense to see your totals and chart here.
          </p>
          <Link href="/transactions" className={buttonClass}>
            Add a transaction
          </Link>
        </Card>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 font-semibold">Expenses by category</h2>
            {summary.expensesByCategory.length ? (
              <CategoryChart data={summary.expensesByCategory} />
            ) : (
              <p className="text-sm text-slate-600">No expenses recorded this month.</p>
            )}
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Recent transactions</h2>
              <Link href={`/transactions?month=${month}`} className="text-sm text-brand underline">
                View all
              </Link>
            </div>
            <TransactionList items={rows.slice(0, 5)} />
          </Card>
        </div>
      )}
    </>
  );
}
