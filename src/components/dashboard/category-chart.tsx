"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CategoryTotal } from "@/lib/calculations/summary";
import { formatPKR } from "@/lib/currency";

export function CategoryChart({ data }: { data: CategoryTotal[] }) {
  return (
    <>
      <div aria-hidden style={{ height: data.length * 40 + 16 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="spent" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#f43f5e" />
                <stop offset="1" stopColor="#be185d" />
              </linearGradient>
            </defs>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="category" width={96} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip formatter={(value) => [formatPKR(Number(value)), "Spent"]} cursor={{ fill: "#f1f5f9" }} />
            <Bar dataKey="total" fill="url(#spent)" radius={[0, 9, 9, 0]} barSize={18} animationDuration={900} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Exact figures, also available to screen readers. */}
      <dl className="mt-3 space-y-1 text-sm">
        {data.map((c) => (
          <div key={c.category} className="flex justify-between">
            <dt className="text-slate-600">{c.category}</dt>
            <dd className="font-medium tabular-nums">{formatPKR(c.total)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
