import { Skeleton } from "@/components/ui/skeleton";
import type { Summary } from "@/lib/season-summary";
import { cn } from "@/lib/utils";
import Link from "next/link";

const columns =
  "grid grid-cols-[minmax(0,1fr)_repeat(3,3.25rem)] items-center gap-2 px-3 sm:grid-cols-[minmax(0,1fr)_repeat(3,4rem)] sm:gap-4";

type LabelHeading = "League" | "Year";

function SeasonRowsHeading({ labelHeading }: { labelHeading: LabelHeading }) {
  return (
    <div
      aria-hidden="true"
      className={cn(columns, "border-b border-border py-2 text-xs font-medium text-muted-foreground")}
    >
      <span>{labelHeading}</span>
      <span className="text-right">Place</span>
      <span className="text-right">Wins</span>
      <span className="text-right">Points</span>
    </div>
  );
}

export function SeasonRowsSkeleton({
  labelHeading = "League",
  rowCount = 3,
}: {
  labelHeading?: LabelHeading;
  rowCount?: number;
}) {
  return (
    <div aria-hidden="true" className="rounded-lg border border-border">
      <SeasonRowsHeading labelHeading={labelHeading} />
      <div className="divide-y divide-border">
        {Array.from({ length: rowCount }, (_, index) => (
          <div key={index} className={cn(columns, "min-h-14 py-2")}>
            <div className="space-y-2">
              <Skeleton className="h-3 w-24 max-w-full" />
              {labelHeading === "League" && <Skeleton className="h-2.5 w-9" />}
            </div>
            <Skeleton className="h-3 w-5 justify-self-end" />
            <Skeleton className="h-3 w-5 justify-self-end" />
            <Skeleton className="h-3 w-7 justify-self-end" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SeasonRows({
  rows,
  labelHeading = "League",
}: {
  rows: { label: string; href: string; summary: Summary | null }[];
  labelHeading?: LabelHeading;
}) {
  return (
    <div className="rounded-lg border border-border">
      <SeasonRowsHeading labelHeading={labelHeading} />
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
