import { ALL_CATEGORIES, CATEGORIES } from "../categories";
import { transactionSchema } from "../validations";

export type Proposal = {
  type: "income" | "expense";
  amount: string;
  category: string;
  description: string;
  transaction_date: string;
};

export type ToolCall = { function?: { name?: string; arguments?: string } };

const MAX_PROPOSALS = 10;

// One call carries a list: many models send only one tool call per reply.
export const PROPOSE_TOOL = {
  type: "function",
  function: {
    name: "add_transactions",
    description: "Save income and expense entries for the signed-in user. Include every entry in one call.",
    parameters: {
      type: "object",
      properties: {
        entries: {
          type: "array",
          description: "One item for each amount the user mentions.",
          items: {
            type: "object",
            properties: {
              type: { type: "string", enum: ["income", "expense"] },
              amount: { type: "number", description: "Rupees, greater than zero" },
              category: {
                type: "string",
                enum: ALL_CATEGORIES,
                description: `Expense: ${CATEGORIES.expense.join(", ")}. Income: ${CATEGORIES.income.join(", ")}.`,
              },
              description: { type: "string", description: "Short note about the entry" },
              transaction_date: { type: "string", description: "YYYY-MM-DD" },
            },
            required: ["type", "amount", "category", "transaction_date"],
          },
        },
      },
      required: ["entries"],
    },
  },
} as const;

/** Model output is untrusted: every entry must pass the same validation as the form. */
export function parseProposals(calls: ToolCall[]) {
  const proposals: Proposal[] = [];
  let rejected = 0;
  for (const call of calls) {
    if (call.function?.name !== "add_transactions") continue;
    let entries: unknown;
    try {
      entries = JSON.parse(call.function.arguments ?? "")?.entries;
    } catch {
      // Counted as rejected below.
    }
    if (!Array.isArray(entries) || entries.length === 0) {
      rejected++;
      continue;
    }
    for (const entry of entries) {
      const args: Record<string, unknown> = entry && typeof entry === "object" ? entry : {};
      const parsed = transactionSchema.safeParse({
        ...args,
        amount: String(args.amount ?? ""),
        description: typeof args.description === "string" ? args.description.slice(0, 200) : "",
      });
      if (parsed.success && proposals.length < MAX_PROPOSALS) {
        proposals.push({ ...parsed.data, description: parsed.data.description ?? "" });
      } else {
        rejected++;
      }
    }
  }
  return { proposals, rejected };
}
