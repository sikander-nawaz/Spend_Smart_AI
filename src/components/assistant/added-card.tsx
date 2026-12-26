"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteTransaction } from "@/app/actions/transactions";
import { formatPKR } from "@/lib/currency";
import { dateLabel } from "@/lib/dates";
import type { Transaction } from "@/types";
import { AiTag } from "../ui";

export function AddedCard({ entry }: { entry: Transaction }) {
  const router = useRouter();
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function undo() {
    setError("");
    startTransition(async () => {
      const form = new FormData();
      form.set("id", entry.id);
      try {
        const result = await deleteTransaction({}, form);
        if (result.error) setError(result.error);
        else {
          setRemoved(true);
          router.refresh();
        }
      } catch {
        setError("Could not undo. Check the Transactions page.");
      }
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
      <AiTag />
      <p className={`mt-1 font-semibold ${removed ? "line-through opacity-50" : ""}`}>
        {entry.type === "income" ? "Income" : "Expense"}: {formatPKR(entry.amount)}
      </p>
      <p className="break-words text-slate-500">
        {entry.description ? `${entry.description} · ` : ""}
        {entry.category} · {dateLabel(entry.transaction_date)}
      </p>
      {removed ? (
        <p role="status" className="mt-1 text-slate-500">
          Removed.
        </p>
      ) : (
        <button type="button" onClick={undo} disabled={pending} className="mt-1 font-medium text-rose-700 underline disabled:opacity-50">
          {pending ? "Removing…" : "Undo"}
        </button>
      )}
      {error && (
        <p role="alert" className="text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
