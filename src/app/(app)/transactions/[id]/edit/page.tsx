import Link from "next/link";
import { notFound } from "next/navigation";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { Card } from "@/components/ui";
import { COLUMNS } from "@/lib/data";
import { today } from "@/lib/dates";
import { requireUser } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validations";
import type { Transaction } from "@/types";

export default async function EditPage({ params }: PageProps<"/transactions/[id]/edit">) {
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("transactions")
    .select(COLUMNS)
    .eq("id", id.data)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Could not load the transaction.");
  if (!data) notFound();

  return (
    <>
      <Link href="/transactions" className="text-sm text-emerald-700 underline">
        ← Back to transactions
      </Link>
      <Card>
        <h1 className="mb-3 text-lg font-semibold">Edit transaction</h1>
        <TransactionForm transaction={data as Transaction} defaultDate={today()} />
      </Card>
    </>
  );
}
