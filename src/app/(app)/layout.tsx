import { AssistantWidget } from "@/components/assistant/widget";
import { Nav } from "@/components/layout/nav";

// Signed-in pages are always rendered per request, never prerendered.
export const dynamic = "force-dynamic";
import { aiConfig } from "@/lib/ai";
import { requireUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-4xl space-y-4 px-4 pt-6 pb-44 md:ml-56 md:pb-28 lg:px-8">{children}</main>
      <AssistantWidget configured={Boolean(aiConfig())} />
    </>
  );
}
