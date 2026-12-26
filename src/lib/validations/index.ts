import { z } from "zod";
import { CATEGORIES } from "../categories";

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const transactionSchema = z
  .object({
    type: z.enum(["income", "expense"], { error: "Choose income or expense." }),
    // Kept as a string so it reaches the numeric column without float rounding.
    amount: z
      .string({ error: "Enter an amount." })
      .trim()
      .regex(/^\d{1,10}(\.\d{1,2})?$/, "Enter a number with at most 2 decimal places.")
      .refine((v) => Number(v) > 0, "Amount must be greater than zero."),
    category: z.string({ error: "Choose a category." }),
    description: z
      .string()
      .trim()
      .max(200, "Keep the description under 200 characters.")
      .transform((v) => v || null),
    transaction_date: z
      .string({ error: "Choose a date." })
      .refine(isRealDate, "Enter a valid date.")
      .refine((v) => v >= "1900-01-01" && v <= "2100-12-31", "Date is out of range."),
  })
  .refine((t) => (CATEGORIES[t.type] as readonly string[]).includes(t.category), {
    path: ["category"],
    message: "Choose a category that matches the type.",
  });

export const idSchema = z.uuid();

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(72),
});

export const signupSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Use at most 72 characters."),
  display_name: z.string().trim().max(60, "Keep your name under 60 characters."),
});

export const nameSchema = z.object({
  display_name: z.string().trim().min(1, "Enter your name.").max(60, "Keep your name under 60 characters."),
});

const currentPassword = z.string().min(1, "Enter your current password.").max(72);

export const emailSchema = z.object({
  email: z.email("Enter a valid email address."),
  current_password: currentPassword,
});

export const passwordSchema = z
  .object({
    current_password: currentPassword,
    password: z.string().min(8, "Use at least 8 characters.").max(72, "Use at most 72 characters."),
    confirm_password: z.string(),
  })
  .refine((v) => v.password === v.confirm_password, {
    path: ["confirm_password"],
    message: "The new passwords do not match.",
  });

export const assistantSchema = z.object({
  question: z.string().trim().min(1, "Type a question.").max(500, "Keep the question under 500 characters."),
  month: z.string().regex(/^(19|20)\d{2}-(0[1-9]|1[0-2])$/),
});
