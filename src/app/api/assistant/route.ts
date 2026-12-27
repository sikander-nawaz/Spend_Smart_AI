import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { buildPrompt, SYSTEM_PROMPT } from "@/lib/calculations/ai-context";
import { parseProposals } from "@/lib/calculations/proposals";
import { COLUMNS, monthTransactions } from "@/lib/data";
import { shiftMonth, today } from "@/lib/dates";
import { supabaseEnv } from "@/lib/env";
import { AiError, aiConfig, askModel } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";
import { assistantSchema } from "@/lib/validations";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!supabaseEnv()) return fail("The app is not configured yet.", 503);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return fail("Please log in again.", 401);

  const parsed = assistantSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

  const config = aiConfig();
  if (!config) {
    return fail("SpendSmart AI is not set up. Add OPENROUTER_API_KEY and OPENROUTER_MODEL.", 503);
  }

  const { data: allowed, error: limitError } = await supabase.rpc("consume_ai_request");
  if (limitError) return fail("Could not check your usage limit. Please try again.", 500);
  if (!allowed) return fail("You have reached the question limit. Please wait and try again.", 429);

  try {
    const { question, month } = parsed.data;
    const previous = shiftMonth(month, -1);
    const [rows, previousRows] = await Promise.all([
      monthTransactions(supabase, auth.user.id, month),
      monthTransactions(supabase, auth.user.id, previous),
    ]);
    const prompt = buildPrompt(question, { month, rows }, { month: previous, rows: previousRows }, today());
    const reply = await askModel(config, SYSTEM_PROMPT, prompt);
    const { proposals, rejected } = parseProposals(reply.toolCalls);
    // Entries have already passed the same validation as the form. The user id comes
    // from the session, never from the model, and RLS enforces it again.
    let added: unknown[] = [];
    if (proposals.length) {
      const { data, error } = await supabase
        .from("transactions")
        .insert(proposals.map((p) => ({ ...p, description: p.description || null, user_id: auth.user.id, added_by_ai: true })))
        .select(COLUMNS);
      if (error) return fail("I could not save that. Nothing was added. Please try again.", 500);
      added = data;
      revalidatePath("/", "layout");
    }

    // When entries are involved the app writes the wording, so it matches what really happened.
    let answer = reply.text;
    if (added.length) {
      answer = `Added ${added.length === 1 ? "1 entry" : `${added.length} entries`} to your dashboard.`;
      if (rejected) answer += " I could not add the rest, so please check the details.";
    } else if (rejected || !answer) {
      answer = "I could not add that entry. Please write the amount, what it was for, and the date.";
    }
    return NextResponse.json({ answer, added });
  } catch (error) {
    if (error instanceof AiError) return fail(error.message, error.status);
    return fail("Something went wrong. Please try again.", 500);
  }
}
