import { BookOpen, Briefcase, Car, Clapperboard, Gift, HeartPulse, Laptop, Receipt, ShoppingBag, Tag, Utensils, Wallet } from "lucide-react";

const ICONS = {
  Food: Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  Bills: Receipt,
  Education: BookOpen,
  Health: HeartPulse,
  Entertainment: Clapperboard,
  Salary: Briefcase,
  Allowance: Wallet,
  Freelance: Laptop,
  Gift: Gift,
} as Record<string, typeof Tag>;

export function CategoryIcon({ category, income }: { category: string; income: boolean }) {
  const Icon = ICONS[category] ?? Tag;
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${income ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
