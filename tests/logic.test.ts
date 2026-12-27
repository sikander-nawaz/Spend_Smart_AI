import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/lib/calculations/ai-context";
import { parseProposals } from "../src/lib/calculations/proposals";
import { runningBalance, summarize } from "../src/lib/calculations/summary";
import { formatPKR } from "../src/lib/currency";
import { monthRange, parseMonth, today } from "../src/lib/dates";
import { transactionSchema } from "../src/lib/validations";

const valid = { type: "expense", amount: "250.50", category: "Food", description: "", transaction_date: "2026-12-01" };

describe("validation", () => {
  it("accepts a normal transaction and blanks become null", () => {
    expect(transactionSchema.parse(valid).description).toBeNull();
  });
  it.each([
    { amount: "0" },
    { amount: "-5" },
    { amount: "1.234" },
    { amount: "1e5" },
    { amount: "abc" },
    { amount: "99999999999" },
    { type: "transfer" },
    { category: "Salary" },
    { transaction_date: "2026-02-30" },
    { transaction_date: "1800-01-01" },
    { description: "x".repeat(201) },
  ])("rejects %o", (bad) => {
    expect(transactionSchema.safeParse({ ...valid, ...bad }).success).toBe(false);
  });
});

describe("totals", () => {
  it("adds decimals exactly and sorts categories", () => {
    const s = summarize([
      { type: "income", amount: 1000, category: "Salary" },
      { type: "expense", amount: 0.1, category: "Food" },
      { type: "expense", amount: 0.2, category: "Food" },
      { type: "expense", amount: 99.7, category: "Bills" },
    ]);
    expect(s).toMatchObject({ income: 1000, expenses: 100, balance: 900, count: 4 });
    expect(s.expensesByCategory).toEqual([
      { category: "Bills", total: 99.7 },
      { category: "Food", total: 0.3 },
    ]);
  });
  it("handles an empty month", () => {
    expect(summarize([])).toMatchObject({ income: 0, expenses: 0, balance: 0, count: 0 });
  });
});

describe("formatting and dates", () => {
  it("formats rupees", () => {
    expect(formatPKR(1234.5)).toBe("Rs. 1,234.50");
    expect(formatPKR(-40)).toBe("-Rs. 40.00");
  });
  it("handles year boundaries and Pakistan time", () => {
    expect(monthRange("2026-12")).toEqual({ start: "2026-12-01", end: "2027-01-01" });
    expect(today(new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
    expect(parseMonth("2026-13")).toBe(today().slice(0, 7));
  });
});

describe("AI prompt", () => {
  it("contains totals but no descriptions or ids", () => {
    const rows = [
      { id: "secret-id", type: "expense" as const, amount: 500, category: "Food", description: "private note", transaction_date: "2026-12-02" },
    ];
    const prompt = buildPrompt("How much on food?", { month: "2026-12", rows }, { month: "2026-11", rows: [] }, "2026-12-26");
    expect(prompt).toContain('"Food":"Rs. 500.00"');
    expect(prompt).not.toContain("private note");
    expect(prompt).not.toContain("secret-id");
  });
});

describe("AI tool calls", () => {
  const call = (args: unknown) => ({
    function: { name: "add_transactions", arguments: typeof args === "string" ? args : JSON.stringify(args) },
  });
  it("keeps every entry in one call", () => {
    const { proposals, rejected } = parseProposals([
      call({
        entries: [
          { ...valid, type: "income", amount: 25000, category: "Salary" },
          { ...valid, amount: 1000, category: "Transport" },
          { ...valid, amount: 2000, category: "Health" },
        ],
      }),
    ]);
    expect(rejected).toBe(0);
    expect(proposals.map((p) => p.amount)).toEqual(["25000", "1000", "2000"]);
  });
  it("rejects bad entries but keeps good ones", () => {
    const result = parseProposals([call({ entries: [{ ...valid, amount: -1 }, null, valid] })]);
    expect(result.proposals).toHaveLength(1);
    expect(result.rejected).toBe(2);
  });
  it("rejects broken calls and ignores unknown tools", () => {
    const result = parseProposals([
      call("{not json"),
      call("null"),
      call({ entries: [] }),
      { function: { name: "delete_everything", arguments: "{}" } },
    ]);
    expect(result).toEqual({ proposals: [], rejected: 3 });
  });
  it("caps the number of entries", () => {
    expect(parseProposals([call({ entries: Array(12).fill(valid) })]).proposals).toHaveLength(10);
  });
});

describe("running balance", () => {
  it("adds up day by day, oldest first", () => {
    expect(
      runningBalance([
        { type: "expense", amount: 200, transaction_date: "2026-12-05" },
        { type: "income", amount: 1000, transaction_date: "2026-12-01" },
        { type: "expense", amount: 100, transaction_date: "2026-12-05" },
      ]),
    ).toEqual([0, 1000, 700]);
  });
});
