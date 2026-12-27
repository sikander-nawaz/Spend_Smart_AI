"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { deleteTransaction } from "@/app/actions/transactions";
import { formatPKR } from "@/lib/currency";
import { dateLabel } from "@/lib/dates";
import { CategoryIcon } from "../category-icon";
import { AiTag } from "../ui";
import type { FormState, Transaction } from "@/types";

export function TransactionList({ items, editable = false }: { items: Transaction[]; editable?: boolean }) {
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((t) => (
        <Row key={t.id} t={t} editable={editable} />
      ))}
    </ul>
  );
}

function Row({ t, editable }: { t: Transaction; editable: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteTransaction, {});
  const income = t.type === "income";
  return (
    <li className="-mx-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-2 py-3 transition-colors hover:bg-mist">
      <CategoryIcon category={t.category} income={income} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium break-words">
          {t.added_by_ai && <AiTag />}
          {t.description || t.category}
        </p>
        <p className="text-xs text-slate-500">
          {t.category} · {dateLabel(t.transaction_date)}
        </p>
      </div>
      <p className={`text-sm font-semibold tabular-nums ${income ? "text-emerald-700" : "text-rose-700"}`}>
        {income ? "+" : "−"} {formatPKR(t.amount)}
      </p>
      {editable && (
        <div className="flex gap-1">
          <Link href={`/transactions/${t.id}/edit`} aria-label={`Edit ${t.description || t.category}`} className="rounded-md p-2 text-slate-500 hover:bg-slate-100">
            <Pencil className="size-4" />
          </Link>
          <form
            action={action}
            onSubmit={(e) => {
              if (!confirm(`Delete this ${t.type} of ${formatPKR(t.amount)}?`)) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={t.id} />
            <button disabled={pending} aria-label={`Delete ${t.description || t.category}`} className="rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50">
              <Trash2 className="size-4" />
            </button>
          </form>
        </div>
      )}
      {state.error && (
        <p role="alert" className="w-full text-sm text-rose-700">
          {state.error}
        </p>
      )}
    </li>
  );
}
