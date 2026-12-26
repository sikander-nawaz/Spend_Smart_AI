import Link from "next/link";
import { shiftMonth } from "@/lib/dates";
import { inputClass, secondaryClass } from "../ui";

export function MonthPicker({ month, path }: { month: string; path: string }) {
  return (
    <div className="flex items-center gap-2">
      <Link href={`${path}?month=${shiftMonth(month, -1)}`} aria-label="Previous month" className={secondaryClass}>
        ‹
      </Link>
      <form action={path} className="flex items-center gap-2">
        <label htmlFor="month" className="sr-only">
          Month
        </label>
        <input key={month} id="month" name="month" type="month" defaultValue={month} className={`${inputClass} w-40`} />
        <button className={secondaryClass}>Show</button>
      </form>
      <Link href={`${path}?month=${shiftMonth(month, 1)}`} aria-label="Next month" className={secondaryClass}>
        ›
      </Link>
    </div>
  );
}
