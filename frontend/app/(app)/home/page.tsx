import { SeasonRows } from "@/components/season-rows";
import { Button } from "@/components/ui/button";
import { getSeasons, getSummaries, SeasonLoadError } from "@/lib/league-summaries";
import { getMemberships, MembershipLoadError } from "@/lib/player-leagues";
import type { Season } from "@/lib/season-summary";
import { Suspense } from "react";

async function getHomeRows() {
  const members = await getMemberships();
  if (members.length === 0) return [];

  const seasons = await getSeasons(members.map(({ leagueId }) => leagueId));
  const featuredSeasons = new Map<string, Season>();
  for (const season of seasons) {
    if (!featuredSeasons.has(season.leagueId)) {
      featuredSeasons.set(season.leagueId, season);
    }
  }

  const summaries = await getSummaries(members, [...featuredSeasons.values()]);
  return members.map(({ leagueId, name }) => {
    const summary = summaries.get(leagueId)?.[0] ?? null;
    const overview = `/leagues/${leagueId}`;
    return {
      label: name,
      href: summary ? `${overview}/seasons/${summary.id}` : overview,
      summary,
    };
  });
}

async function HomeContent() {
  let rows: Awaited<ReturnType<typeof getHomeRows>>;
  try {
    rows = await getHomeRows();
  } catch (error) {
    if (error instanceof MembershipLoadError) return null;
    if (!(error instanceof SeasonLoadError)) throw error;

    return (
      <form action="/home" className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-sm text-muted-foreground">
          Could not load your season standings.
        </p>
        <Button type="submit" variant="outline" size="sm">Retry</Button>
      </form>
    );
  }

  return rows.length > 0 ? (
    <SeasonRows rows={rows} />
  ) : (
    <p className="text-muted-foreground">
      You are not part of any leagues yet.
    </p>
  );
}

export default function HomePage() {
  return (
    <section aria-labelledby="your-season-heading" className="flex flex-col gap-4">
      <h1 id="your-season-heading" className="text-2xl font-bold">Your season</h1>
      <Suspense fallback={<p role="status" className="text-muted-foreground">Loading your seasons…</p>}>
        <HomeContent />
      </Suspense>
    </section>
  );
}
