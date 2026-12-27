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
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 bg-ink md:inset-y-3 md:right-auto md:left-3 md:w-52 md:rounded-3xl md:p-3">
      <p className="mt-2 mb-8 hidden items-center gap-2 px-1 font-display text-xl font-bold text-white md:flex">
        <span className="rounded-xl bg-white p-1">
          <Logo size={32} />
        </span>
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
                className={`flex flex-col items-center gap-1 py-2 text-xs md:flex-row md:gap-3 md:rounded-xl md:px-3 md:py-2.5 md:text-sm ${active ? "font-semibold text-white md:bg-gradient-to-r md:from-[#0d7a68] md:to-brand md:shadow-lg" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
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
