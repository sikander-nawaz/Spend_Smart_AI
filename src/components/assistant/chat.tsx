"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Transaction } from "@/types";
import { Alert, buttonClass, inputClass, secondaryClass } from "../ui";
import { AddedCard } from "./added-card";

const EXAMPLES = [
  "Where did I spend the most this month?",
  "Give me three ways to reduce my expenses.",
  "How much did I spend on food?",
  "I spent 500 on transport today. Add it.",
];

type Message = { from: "you" | "ai"; text: string; added?: Transaction[] };

export function Chat({ month }: { month: string }) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function ask(question: string) {
    if (!question.trim() || pending) return;
    setPending(true);
    setError("");
    setMessages((m) => [...m, { from: "you", text: question }]);
    setInput("");
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, month }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.answer) throw new Error(body?.error ?? "Something went wrong. Please try again.");
      setMessages((m) => [...m, { from: "ai", text: body.answer, added: body.added }]);
      if (body.added?.length) router.refresh();
    } catch (e) {
      setError(e instanceof TypeError ? "Network error. Check your transactions before sending it again." : (e as Error).message);
      setInput(question);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div aria-live="polite" className="space-y-3">
        {messages.map((m, i) => (
          <div key={i} className="rise space-y-2">
            <div className={`max-w-[90%] rounded-xl px-4 py-2 text-sm whitespace-pre-wrap ${m.from === "you" ? "ml-auto w-fit bg-emerald-700 text-white" : "w-fit bg-slate-100"}`}>
              <span className="sr-only">{m.from === "you" ? "You: " : "SpendSmart AI: "}</span>
              {m.text}
            </div>
            {m.added?.map((entry) => <AddedCard key={entry.id} entry={entry} />)}
          </div>
        ))}
        {pending && <p className="animate-pulse text-sm text-slate-500">SpendSmart AI is thinking…</p>}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)} disabled={pending} className={secondaryClass}>
              {q}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex gap-2"
      >
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <input id="question" value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Ask a question, or say what you spent" className={inputClass} />
        <button disabled={pending || !input.trim()} className={buttonClass}>
          Send
        </button>
      </form>
      <p className="text-xs text-slate-500">
        AI answers can be wrong and are not professional financial advice. Your dashboard shows the exact totals.
      </p>
    </div>
  );
}
