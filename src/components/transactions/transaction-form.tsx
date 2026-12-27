"use client";

import { useActionState, useState } from "react";
import { saveTransaction } from "@/app/actions/transactions";
import { CATEGORIES, type TransactionType } from "@/lib/categories";
import type { FormState, Transaction } from "@/types";
import { Alert, buttonClass, Field, inputClass } from "../ui";

export function TransactionForm({ transaction, defaultDate }: { transaction?: Transaction; defaultDate: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveTransaction, {});
  // React resets a form after its action; the key remounts it with the right starting values.
  const [version, setVersion] = useState(0);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    setVersion(version + 1);
  }
  const initial = state.values ?? {
    type: transaction?.type ?? "expense",
    amount: transaction ? transaction.amount.toFixed(2) : "",
    category: transaction?.category ?? "",
    description: transaction?.description ?? "",
    transaction_date: transaction?.transaction_date ?? defaultDate,
  };

  return (
    <form action={action} className="space-y-4">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}
      {transaction && <input type="hidden" name="id" value={transaction.id} />}
      <Fields key={version} initial={initial} errors={state.fieldErrors} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Saving…" : transaction ? "Save changes" : "Add transaction"}
      </button>
    </form>
  );
}

function Fields({ initial, errors }: { initial: Record<string, string>; errors: FormState["fieldErrors"] }) {
  const [type, setType] = useState<TransactionType>(initial.type === "income" ? "income" : "expense");
  const [category, setCategory] = useState(initial.category);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Type" name="type" error={errors?.type}>
        <select
          id="type"
          name="type"
          value={type}
          onChange={(e) => {
            setType(e.target.value as TransactionType);
            setCategory("");
          }}
          className={inputClass}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </Field>
      <Field label="Amount (Rs.)" name="amount" error={errors?.amount}>
        <input id="amount" name="amount" type="number" inputMode="decimal" min="0.01" max="9999999999.99" step="0.01" required defaultValue={initial.amount} aria-invalid={!!errors?.amount} className={inputClass} />
      </Field>
      <Field label="Category" name="category" error={errors?.category}>
        <select id="category" name="category" required value={category} onChange={(e) => setCategory(e.target.value)} aria-invalid={!!errors?.category} className={inputClass}>
          <option value="" disabled>
            Choose a category
          </option>
          {CATEGORIES[type].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="Date" name="transaction_date" error={errors?.transaction_date}>
        <input id="transaction_date" name="transaction_date" type="date" required min="1900-01-01" max="2100-12-31" defaultValue={initial.transaction_date} aria-invalid={!!errors?.transaction_date} className={inputClass} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Description (optional)" name="description" error={errors?.description}>
          <input id="description" name="description" maxLength={200} defaultValue={initial.description} className={inputClass} />
        </Field>
      </div>
    </div>
  );
}
