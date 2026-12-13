import { cn } from "@/lib/utils";
import Link from "next/link";

const tabs = [
  { id: "overview", label: "Overview", path: "" },
  { id: "settings", label: "Settings", path: "/settings" },
  { id: "manage", label: "Manage league", path: "/manage" },
] as const;

export function LeagueHeader({
  league,
  active,
  hasPlayerProfile,
  isCommissioner,
}: {
  league: { leagueId: string; name: string };
  active: "overview" | "settings" | "manage";
  hasPlayerProfile: boolean;
  isCommissioner: boolean;
}) {
  const visibleTabs = tabs.filter(({ id }) => {
    if (id === "settings") return hasPlayerProfile;
    if (id === "manage") return isCommissioner;
    return true;
  });

  return (
    <header className="space-y-3">
      <h1 className="wrap-anywhere text-2xl font-bold">{league.name}</h1>
      <nav aria-label="League pages" className="flex flex-wrap gap-4 border-b border-border">
        {visibleTabs.map(({ id, label, path }) => (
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
