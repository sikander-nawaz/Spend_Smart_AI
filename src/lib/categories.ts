export const CATEGORIES = {
  expense: ["Food", "Transport", "Shopping", "Bills", "Education", "Health", "Entertainment", "Other"],
  income: ["Salary", "Allowance", "Freelance", "Gift", "Other"],
} as const;

export type TransactionType = keyof typeof CATEGORIES;

export const ALL_CATEGORIES: string[] = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];
