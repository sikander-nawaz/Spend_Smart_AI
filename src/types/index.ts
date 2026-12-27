import type { TransactionType } from "../lib/categories";

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string | null;
  transaction_date: string;
  added_by_ai?: boolean;
};

export type FormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Submitted values, so a failed form is not wiped. */
  values?: Record<string, string>;
};
