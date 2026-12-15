import { loadBracketData } from "@/components/bracket/data";
import { SeasonBracket } from "@/components/bracket/season-bracket";
import { getTeamStatuses } from "@/components/bracket/season-results";
import { ScoreTable } from "@/components/score-table";
import { TeamList } from "@/components/team-list";
import { Button } from "@/components/ui/button";
import { fetchTeamListData } from "@/lib/team-list-data";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Settings } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const seasonSections = [
  { id: "standings", label: "Standings" },
  { id: "teams", label: "Teams" },
  { id: "bracket", label: "Bracket" },
];

async function SeasonContent({
  params,
}: {
  params: Promise<{ leagueId: string; seasonId: string }>;
}) {
  const { leagueId, seasonId } = await params;
  const supabase = await createClient();

  const { data: season } = await supabase
    .from("league_season")
    .select("id, tournament_id, tournament(year), league(name)")
    .eq("id", seasonId)
    .eq("league_id", leagueId)
    .single();

  if (!season) {
    notFound();
  }

  const leagueName =
    (season.league as unknown as { name: string })?.name ?? "League";
  const year =
    (season.tournament as unknown as { year: number })?.year ?? null;

  const [{ teamListData, playersForFilter }, bracket] = await Promise.all([
    fetchTeamListData(supabase, season.tournament_id, season.id),
    loadBracketData(season.id, season.tournament_id),
  ]);
  const statuses = getTeamStatuses(teamListData.map((team) => team.tournament_team_id), bracket);
  const teams = teamListData.map((team) => ({
    ...team,
    status: statuses.get(team.tournament_team_id),
  }));

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button asChild variant="ghost" className="min-h-11 px-2">
            <Link href={`/leagues/${leagueId}`}>
              <ArrowLeft aria-hidden="true" />
              League overview
            </Link>
          </Button>
          <Button asChild variant="outline" className="min-h-11 px-2">
            <Link href={`/leagues/${leagueId}/seasons/${season.id}/settings`}>
              <Settings aria-hidden="true" />
              Season settings
            </Link>
          </Button>
        </div>
        <h1 className="wrap-anywhere text-2xl font-bold">
          {leagueName}
          <span className="block text-lg font-normal text-muted-foreground">
            {year ?? "Season"}
          </span>
        </h1>
        <nav aria-label="Season sections" className="flex flex-wrap gap-1 border-b">
          {seasonSections.map(({ id, label }) => (
            <Button key={id} asChild variant="ghost" className="min-h-11 px-3">
              <a href={`#${id}`}>{label}</a>
            </Button>
          ))}
        </nav>
      </header>
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <section id="standings" aria-label="Standings" className="min-w-0 scroll-mt-5">
          <ScoreTable leagueSeasonId={season.id} />
        </section>
        <section id="teams" aria-label="Teams" className="min-w-0 scroll-mt-5">
          <TeamList teams={teams} players={playersForFilter} showTournamentStatus />
        </section>
      </div>
      <section id="bracket" aria-labelledby="bracket-heading" className="min-w-0 scroll-mt-5 space-y-4">
        <h2 id="bracket-heading" className="text-lg font-semibold">
          Bracket
        </h2>
        <SeasonBracket bracket={bracket} year={year} />
      </section>
    </div>
  );
}

export default function SeasonPage({
  params,
}: {
  params: Promise<{ leagueId: string; seasonId: string }>;
}) {
  return (
    <Suspense>
      <SeasonContent params={params} />
    </Suspense>
  );
}
