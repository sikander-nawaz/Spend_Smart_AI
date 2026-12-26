import { LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { EmailForm, NameForm, PasswordForm } from "@/components/settings/account-forms";
import { Card, secondaryClass } from "@/components/ui";
import { dateLabel, today } from "@/lib/dates";
import { requireUser } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const count = () => supabase.from("transactions").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  const [{ data: profile }, all, byAi] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    count(),
    count().eq("added_by_ai", true),
  ]);
  const name: string = profile?.display_name ?? "";
  const stats = [
    { label: "Member since", value: dateLabel(today(new Date(user.created_at))) },
    { label: "Transactions", value: all.count ?? "—" },
    { label: "Added by AI", value: byAi.count ?? "—" },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold">Settings</h1>
      <section className="rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-600 p-6 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-2xl font-bold text-emerald-800">
            {(name || user.email || "?").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-xl font-bold break-words">{name || "Add your name"}</p>
            <p className="text-sm break-all text-emerald-50">{user.email}</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-white/15 p-3">
              <dt className="text-xs text-emerald-50">{s.label}</dt>
              <dd className="text-sm font-semibold sm:text-base">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <NameForm name={name} />
        <EmailForm />
      </div>
      <PasswordForm />
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Log out</h2>
          <p className="text-sm text-slate-500">End your session on this browser.</p>
        </div>
        <form action={logout}>
          <button className={secondaryClass}>
            <LogOut className="size-4" aria-hidden /> Log out
          </button>
        </form>
      </Card>
    </>
  );
}
