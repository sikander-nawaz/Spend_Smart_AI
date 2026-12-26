import { Card } from "@/components/ui";

export default function SetupPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <h1 className="text-lg font-semibold">Supabase is not configured</h1>
        <p className="mt-2 text-sm text-slate-600">
          Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{" "}
          <code>.env.local</code>, then restart the server. See the README for the steps.
        </p>
      </Card>
    </main>
  );
}
