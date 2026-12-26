import { Bot, PieChart, Wallet } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { buttonClass, Card, secondaryClass } from "@/components/ui";

const FEATURES = [
  { icon: Wallet, title: "Track money", text: "Record income and expenses in a few seconds." },
  { icon: PieChart, title: "See habits", text: "Monthly totals and a chart of where your money goes." },
  { icon: Bot, title: "Ask SpendSmart AI", text: "Get plain-language answers about your own spending." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 text-center">
      <Logo size={112} className="float mx-auto" />
      <p className="mt-2 font-bold text-emerald-800">SpendSmart</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Know where your rupees go</h1>
      <p className="mx-auto mt-4 max-w-xl text-slate-600">
        A simple expense tracker with an AI assistant that helps you understand your spending.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/signup" className={buttonClass}>
          Get started
        </Link>
        <Link href="/login" className={secondaryClass}>
          Log in
        </Link>
      </div>
      <div className="mt-14 grid gap-4 text-left sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="lift">
            <Icon className="size-6 text-emerald-700" aria-hidden />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
