import { loadBracketData } from "@/components/bracket/data";
import { SeasonBracket } from "@/components/bracket/season-bracket";
import { getTeamStatuses } from "@/components/bracket/season-results";
import { ScoreTable } from "@/components/score-table";
import { TeamList } from "@/components/team-list";
import { Button } from "@/components/ui/button";
import { fetchTeamListData } from "@/lib/team-list-data";
import { createClient } from "@/lib/supabase/server";
import type { ReactNode } from "react";

const seasonSections = [
  { id: "standings", label: "Standings" },
  { id: "teams", label: "Teams" },
  { id: "bracket", label: "Bracket" },
];

export async function SeasonOverview({ seasonId, tournamentId, leagueName, year, actions }: {
  seasonId: string;
  tournamentId: string;
  leagueName: string;
  year: number | null;
  actions?: ReactNode;
}) {
  const supabase = await createClient();
  const [{ teamListData, playersForFilter }, bracket] = await Promise.all([
    fetchTeamListData(supabase, tournamentId, seasonId),
    loadBracketData(seasonId, tournamentId),
  ]);
  const statuses = getTeamStatuses(teamListData.map((team) => team.tournament_team_id), bracket);
  const teams = teamListData.map((team) => ({
    ...team,
    status: statuses.get(team.tournament_team_id),
  }));

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="space-y-4">
        {actions}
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
          <ScoreTable leagueSeasonId={seasonId} />
        </section>
        <section id="teams" aria-label="Teams" className="min-w-0 scroll-mt-5">
          <TeamList teams={teams} players={playersForFilter} />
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
