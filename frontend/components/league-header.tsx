import type { Membership } from "@/lib/player-leagues";
import { cn } from "@/lib/utils";
import Link from "next/link";

const tabs = [
  { id: "overview", label: "Overview", path: "" },
  { id: "settings", label: "Settings", path: "/settings" },
] as const;

export function LeagueHeader({
  league,
  active,
}: {
  league: Membership;
  active: "overview" | "settings";
}) {
  return (
    <header className="space-y-3">
      <h1 className="wrap-anywhere text-2xl font-bold">{league.name}</h1>
      <nav aria-label="League pages" className="flex gap-4 border-b border-border">
        {tabs.map(({ id, label, path }) => (
          <Link
            key={id}
            href={`/leagues/${league.leagueId}${path}`}
            aria-current={active === id ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center border-b-2 px-2 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
              active === id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
