import { HomeGames, HomeRefresh, HomeRetry } from "@/components/home-games";
import { AnnouncedFallback } from "@/components/loading-announcements";
import { HomeGamesSkeleton, HomePageSkeleton } from "@/components/loading-skeletons";
import { SeasonRows, SeasonRowsSkeleton } from "@/components/season-rows";
import { getHomeGames } from "@/lib/home-games";
import { getSeasons, getSummaries, SeasonLoadError } from "@/lib/league-summaries";
import { getMemberships, MembershipLoadError, type Membership } from "@/lib/player-leagues";
import type { Season } from "@/lib/season-summary";
import { Suspense, type ReactNode } from "react";

type HomeData = { members: Membership[]; seasons: Season[] };

async function Games({ members, seasons }: HomeData) {
  const games = await getHomeGames(members, seasons, new Date().getFullYear()).catch(() => null);
  return <HomeGames games={games} />;
}

async function Standings({ members, seasons }: HomeData) {
  const featuredSeasons = new Map<string, Season>();
  for (const season of seasons) {
    if (!featuredSeasons.has(season.leagueId)) {
      featuredSeasons.set(season.leagueId, season);
    }
  }

  const summaries = await getSummaries(members, [...featuredSeasons.values()]).catch(() => null);
  if (!summaries) return <HomeRetry>Could not load your season standings.</HomeRetry>;

  const rows = members.map(({ leagueId, name }) => {
    const summary = summaries.get(leagueId)?.[0] ?? null;
    const overview = `/leagues/${leagueId}`;
    return {
      label: name,
      href: summary ? `${overview}/seasons/${summary.id}` : overview,
      summary,
    };
  });
  return <SeasonRows rows={rows} />;
}

function YourSeason({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="your-season-heading" className="flex flex-col gap-4">
      <h1 id="your-season-heading" className="text-2xl font-bold">Your season</h1>
      {children}
    </section>
  );
}

async function HomeContent() {
  let members: Membership[];
  let seasons: Season[];
  const firstByLeague = new Map<string, Membership>();
  try {
    members = await getMemberships();
    // Overview and Settings use the first player. Games include every player.
    for (const member of members) {
      if (!firstByLeague.has(member.leagueId)) firstByLeague.set(member.leagueId, member);
    }
    seasons = await getSeasons([...firstByLeague.keys()]);
  } catch (error) {
    if (error instanceof MembershipLoadError) {
      return <YourSeason><HomeRetry>Could not load your leagues.</HomeRetry></YourSeason>;
    }
    if (!(error instanceof SeasonLoadError)) throw error;
    return <YourSeason><HomeRetry>Could not load your seasons.</HomeRetry></YourSeason>;
  }

  if (!members.length) {
    return (
      <YourSeason>
        <p className="text-muted-foreground">You are not part of any leagues yet.</p>
      </YourSeason>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Suspense
        fallback={
          <AnnouncedFallback message="Loading your games…">
            <HomeGamesSkeleton />
          </AnnouncedFallback>
        }
      >
        <Games members={members} seasons={seasons} />
      </Suspense>
      <YourSeason>
        <Suspense
          fallback={
            <AnnouncedFallback message="Loading your season standings…">
              <SeasonRowsSkeleton />
            </AnnouncedFallback>
          }
        >
          <Standings members={[...firstByLeague.values()]} seasons={seasons} />
        </Suspense>
      </YourSeason>
    </div>
  );
}

export default function HomePage() {
  return (
    <HomeRefresh>
      <Suspense
        fallback={
          <AnnouncedFallback message="Loading Home…">
            <HomePageSkeleton />
          </AnnouncedFallback>
        }
      >
        <HomeContent />
      </Suspense>
    </HomeRefresh>
  );
}
