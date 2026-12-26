"use client";

import { ArrowLeftRight, LayoutDashboard, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "../logo";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** Bottom bar on phones, sidebar from tablet-landscape width up. */
export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r md:p-4">
      <p className="mb-8 hidden items-center gap-2 px-2 text-xl font-bold tracking-tight text-slate-900 md:flex">
        <Logo size={40} />
        SpendSmart
      </p>
      <ul className="flex md:flex-col md:gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = path.startsWith(href);
          return (
            <li key={href} className="flex-1 md:flex-none">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2 text-xs md:flex-row md:gap-3 md:rounded-xl md:px-3 md:py-2.5 md:text-sm ${active ? "font-semibold text-emerald-700 md:bg-emerald-600 md:text-white md:shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
