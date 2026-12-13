import { LeagueHeader } from "@/components/league-header";
import { AnnouncedFallback } from "@/components/loading-announcements";
import { LeaguePageSkeleton, LeagueSeasonsSkeleton } from "@/components/loading-skeletons";
import { SeasonRows } from "@/components/season-rows";
import { Button } from "@/components/ui/button";
import { getSeasons, getSummaries, SeasonLoadError } from "@/lib/league-summaries";
import {
  getLeagueAccess,
  getMemberships,
  MembershipLoadError,
  type Membership,
} from "@/lib/player-leagues";
import type { Season } from "@/lib/season-summary";
import Link from "next/link";
import { Suspense } from "react";

async function LeagueSeasons({
  leagueId,
  league,
}: {
  leagueId: string;
  league: Membership | undefined;
}) {
  let seasons: Season[];
  try {
    seasons = await getSeasons([leagueId]);
  } catch (error) {
    if (!(error instanceof SeasonLoadError)) throw error;
    return <p role="status">League seasons are unavailable.</p>;
  }

  const standings = league
    ? await getSummaries([league], seasons).catch((error: unknown) => {
        if (!(error instanceof SeasonLoadError)) throw error;
        return null;
      })
    : undefined;
  const summaries = standings?.get(leagueId) ?? seasons.map((season) => ({
    ...season,
    place: null,
    wins: null,
    points: null,
  }));

  const [featured, ...past] = summaries;
  if (!featured) {
    return <p className="text-muted-foreground">No seasons yet</p>;
  }

  return (
    <>
      {standings === null && <p role="status">Season stats are unavailable.</p>}
      <section
        aria-labelledby="featured-season"
        className="flex flex-col items-start gap-4 rounded-lg border border-border p-4 sm:p-6"
      >
        <h2 id="featured-season" className="text-xl font-semibold">
          {featured.year}
        </h2>
        <dl className="grid w-full max-w-xs grid-cols-3 gap-3">
          <div>
            <dt className="text-sm text-muted-foreground">Place</dt>
            <dd className="font-semibold tabular-nums">{featured.place ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Wins</dt>
            <dd className="font-semibold tabular-nums">{featured.wins ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Points</dt>
            <dd className="font-semibold tabular-nums">{featured.points ?? "—"}</dd>
          </div>
        </dl>
        <Button asChild className="min-h-11 whitespace-normal">
          <Link href={`/leagues/${leagueId}/seasons/${featured.id}`}>
            View standings &amp; bracket
          </Link>
        </Button>
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-seasons" className="space-y-3">
          <h2 id="past-seasons" className="text-lg font-semibold">
            Past seasons
          </h2>
          <SeasonRows
            labelHeading="Year"
            rows={past.map((summary) => ({
              label: String(summary.year),
              href: `/leagues/${leagueId}/seasons/${summary.id}`,
              summary,
            }))}
          />
        </section>
      )}
    </>
  );
}

async function LeagueContent({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const memberships = await getMemberships().catch((error: unknown) => {
    if (!(error instanceof MembershipLoadError)) throw error;
    return null;
  });

  const league = memberships?.find((member) => member.leagueId === leagueId);
  const access =
    league ??
    await getLeagueAccess(leagueId).catch((error: unknown) => {
      if (!(error instanceof MembershipLoadError)) throw error;
      return undefined;
    });

  if (access === undefined || (memberships === null && !access?.isCommissioner)) {
    return <p role="status">League overview is unavailable.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      {access && (league || access.isCommissioner) ? (
        <LeagueHeader
          league={access}
          active="overview"
          hasPlayerProfile={Boolean(league)}
          isCommissioner={access.isCommissioner}
        />
      ) : (
        <h1 className="wrap-anywhere text-2xl font-bold">{access?.name ?? "League"}</h1>
      )}
      <Suspense
        fallback={
          <AnnouncedFallback message="Loading league seasons…">
            <LeagueSeasonsSkeleton />
          </AnnouncedFallback>
        }
      >
        <LeagueSeasons leagueId={leagueId} league={league} />
      </Suspense>
    </div>
  );
}

export default function LeaguePage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <AnnouncedFallback message="Loading league overview…">
          <LeaguePageSkeleton />
        </AnnouncedFallback>
      }
    >
      <LeagueContent params={params} />
    </Suspense>
  );
}
