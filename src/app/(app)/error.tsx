"use client";

import { buttonClass, Card } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card>
      <h1 className="font-semibold">Something went wrong</h1>
      <p className="mt-1 mb-4 text-sm text-slate-600">We could not load this page. Your data has not been changed.</p>
      <button onClick={reset} className={buttonClass}>
        Try again
      </button>
    </Card>
  );
}
