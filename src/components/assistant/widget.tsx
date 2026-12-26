"use client";

import { X } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { monthLabel, parseMonth } from "@/lib/dates";
import { Chat } from "./chat";
import { Mascot } from "./mascot";

/** Floating assistant. It stays mounted, so the chat survives moving between pages. */
export function AssistantWidget({ configured }: { configured: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const param = useSearchParams().get("month");
  // Only the dashboard and history are viewed by month.
  const month = parseMonth(path === "/dashboard" || path === "/transactions" ? param : null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <>
      <div
        role="dialog"
        aria-label="SpendSmart AI"
        className={`pop-in fixed inset-x-3 bottom-40 z-30 flex max-h-[65dvh] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-2xl sm:left-auto sm:w-96 md:right-6 md:bottom-28 md:max-h-[75dvh] ${open ? "" : "hidden"}`}
      >
        <header className="flex items-center gap-3 bg-gradient-to-r from-emerald-700 to-teal-600 px-4 py-3 text-white">
          <Mascot className="size-10" />
          <div className="flex-1">
            <h2 className="font-semibold">SpendSmart AI</h2>
            <p className="text-xs text-emerald-50">Using {monthLabel(month)} and the month before</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1.5 hover:bg-white/20">
            <X className="size-5" />
          </button>
        </header>
        <div className="overflow-y-auto p-4">
          {!configured && (
            <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              The assistant is not set up yet. Add GEMINI_API_KEY to .env.local, then restart.
            </p>
          )}
          <Chat month={month} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close SpendSmart AI" : "Open SpendSmart AI"}
        aria-expanded={open}
        className="fixed right-4 bottom-20 z-30 rounded-full bg-white p-1.5 shadow-xl ring-2 ring-emerald-600 transition-transform hover:scale-110 focus-visible:outline-4 focus-visible:outline-emerald-400 md:right-6 md:bottom-6"
      >
        <Mascot className="float size-14" />
      </button>
    </>
  );
}
