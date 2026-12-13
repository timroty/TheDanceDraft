import type { Summary } from "@/lib/season-summary";
import { cn } from "@/lib/utils";
import Link from "next/link";

const columns =
  "grid grid-cols-[minmax(0,1fr)_repeat(3,3.25rem)] items-center gap-2 px-3 sm:grid-cols-[minmax(0,1fr)_repeat(3,4rem)] sm:gap-4";

export function SeasonRows({
  rows,
  labelHeading = "League",
}: {
  rows: { label: string; href: string; summary: Summary | null }[];
  labelHeading?: "League" | "Year";
}) {
  return (
    <div className="rounded-lg border border-border">
      <div
        aria-hidden="true"
        className={cn(columns, "border-b border-border py-2 text-xs font-medium text-muted-foreground")}
      >
        <span>{labelHeading}</span>
        <span className="text-right">Place</span>
        <span className="text-right">Wins</span>
        <span className="text-right">Points</span>
      </div>
      <ul className="divide-y divide-border">
        {rows.map(({ label, href, summary }) => (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                columns,
                "relative min-h-14 py-2 text-sm hover:bg-accent hover:text-accent-foreground focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
              )}
            >
              <span className="min-w-0 wrap-anywhere">
                <span className="block font-medium">{label}</span>
                {labelHeading === "League" && summary && (
                  <span className="block text-xs text-muted-foreground">{summary.year}</span>
                )}
              </span>
              <span className="text-right tabular-nums">
                <span className="sr-only">Place </span>{summary?.place ?? "—"}
              </span>
              <span className="text-right tabular-nums">
                <span className="sr-only">Wins </span>{summary?.wins ?? "—"}
              </span>
              <span className="text-right tabular-nums">
                <span className="sr-only">Points </span>{summary?.points ?? "—"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
