import { Bot, PieChart, Wallet } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/assistant/mascot";
import { Logo } from "@/components/logo";
import { AiTag, buttonClass, secondaryClass } from "@/components/ui";

const FEATURES = [
  { icon: Wallet, title: "Track money", text: "Record income and expenses in a few seconds.", color: "bg-mint" },
  { icon: PieChart, title: "See habits", text: "Monthly totals and a chart of where your money goes.", color: "bg-sky" },
  { icon: Bot, title: "Ask SpendSmart AI", text: "Get plain-language answers about your own spending.", color: "bg-brand" },
];

export default function Home() {
  return (
    <div className="aurora min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <p className="flex items-center gap-2 font-display text-xl font-bold">
          <Logo size={40} /> SpendSmart
        </p>
        <Link href="/login" className={secondaryClass}>
          Log in
        </Link>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16">
        <div className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:py-16">
          <div>
            <h1 className="text-5xl leading-[1.02] font-extrabold sm:text-6xl">Know where your rupees go</h1>
            <p className="mt-5 max-w-md text-lg text-slate-600">
              Tell the assistant what you spent. It adds the entry, and your dashboard shows the rest.
            </p>
            <Link href="/signup" className={`${buttonClass} mt-8 px-7 py-3 text-base`}>
              Get started
            </Link>
          </div>
          <figure className="mx-auto w-full max-w-sm">
            <div className="space-y-3 rounded-[2rem] bg-ink p-5 text-sm shadow-2xl shadow-brand/40">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Mascot className="float size-11" /> SpendSmart AI
              </div>
              <p className="step-1 ml-auto w-fit rounded-2xl rounded-br-md bg-brand px-4 py-2 text-white">
                I spent 500 on transport today
              </p>
              <p className="step-2 w-fit rounded-2xl rounded-bl-md bg-white/10 px-4 py-2 text-white">
                Added 1 entry to your dashboard.
              </p>
              <div className="step-3 rounded-2xl bg-white p-4">
                <AiTag />
                <p className="mt-2 font-display text-2xl font-bold">Rs. 500.00</p>
                <p className="text-slate-500">Transport expense</p>
              </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-slate-500">An example conversation</figcaption>
          </figure>
        </div>
        <ul className="grid gap-6 border-t border-ink/10 pt-10 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text, color }) => (
            <li key={title} className="lift rounded-3xl p-4 hover:bg-white">
              <span className={`grid size-11 place-items-center rounded-2xl ${color === "bg-brand" ? "text-white" : "text-ink"} ${color}`}>
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-bold">{title}</h2>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
