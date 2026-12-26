const formatter = new Intl.NumberFormat("en-PK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a rupee amount, e.g. "Rs. 1,250.00" or "-Rs. 40.50". */
export function formatPKR(amount: number): string {
  return `${amount < 0 ? "-" : ""}Rs. ${formatter.format(Math.abs(amount))}`;
}
