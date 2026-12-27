import type { Transaction } from "../../types";

export type CategoryTotal = { category: string; total: number };

export type Summary = {
  income: number;
  expenses: number;
  balance: number;
  count: number;
  expensesByCategory: CategoryTotal[];
  incomeByCategory: CategoryTotal[];
};

// Money is added up in whole paisa so that 0.1 + 0.2 style errors cannot appear.
const toPaisa = (amount: number) => Math.round(amount * 100);

export function summarize(transactions: Pick<Transaction, "type" | "amount" | "category">[]): Summary {
  const totals = { income: new Map<string, number>(), expense: new Map<string, number>() };
  for (const t of transactions) {
    const map = totals[t.type];
    map.set(t.category, (map.get(t.category) ?? 0) + toPaisa(t.amount));
  }
  const sum = (map: Map<string, number>) => [...map.values()].reduce((a, b) => a + b, 0);
  const list = (map: Map<string, number>) =>
    [...map]
      .map(([category, paisa]) => ({ category, total: paisa / 100 }))
      .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));

  const income = sum(totals.income);
  const expenses = sum(totals.expense);
  return {
    income: income / 100,
    expenses: expenses / 100,
    balance: (income - expenses) / 100,
    count: transactions.length,
    expensesByCategory: list(totals.expense),
    incomeByCategory: list(totals.income),
  };
}

/** Balance after each day that has entries, oldest first, starting from zero. */
export function runningBalance(transactions: Pick<Transaction, "type" | "amount" | "transaction_date">[]): number[] {
  const byDay = new Map<string, number>();
  for (const t of transactions) {
    const change = t.type === "income" ? toPaisa(t.amount) : -toPaisa(t.amount);
    byDay.set(t.transaction_date, (byDay.get(t.transaction_date) ?? 0) + change);
  }
  let total = 0;
  const days = [...byDay].sort(([a], [b]) => a.localeCompare(b));
  return [0, ...days.map(([, change]) => (total += change) / 100)];
}
