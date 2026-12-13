import { ScoringTable } from "@/components/scoring-table";
import { SettingsTabs } from "@/components/settings-tabs";
import { TeamAssignment } from "@/components/team-assignment";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";

async function SettingsContent({
  params,
}: {
  params: Promise<{ leagueId: string; seasonId: string }>;
}) {
  const { leagueId, seasonId } = await params;
  const supabase = await createClient();

  const { data: season } = await supabase
    .from("league_season")
    .select("id, tournament_id")
    .eq("id", seasonId)
    .eq("league_id", leagueId)
    .single();

  if (!season) {
    notFound();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Check commissioner access
  const { data: league } = await supabase
    .from("league")
    .select("commissioner_id")
    .eq("id", leagueId)
    .single();

  if (!league) {
    redirect(`/leagues/${leagueId}`);
  }

  const isCommissioner = league.commissioner_id === user?.id;

  // Fetch tournament teams with team names
  const { data: tournamentTeams } = await supabase
    .from("tournament_team")
    .select("id, seed, team( name )")
    .eq("tournament_id", season.tournament_id)
    .order("seed");

  // Fetch active league players
  const { data: leaguePlayers } = await supabase
    .from("league_player")
    .select("id, name")
    .eq("league_id", leagueId)
    .eq("active", true)
    .order("name");

  // Fetch existing assignments
  const { data: assignments } = await supabase
    .from("league_season_player")
    .select("id, league_player_id, tournament_team_id")
    .eq("league_season_id", season.id);

  // Fetch existing scoring
  const { data: scoring } = await supabase
    .from("league_season_scoring")
    .select("seed, points")
    .eq("league_season_id", season.id);

  const teams = (tournamentTeams ?? []).map((tt) => ({
    tournament_team_id: tt.id,
    team_name: (tt.team as unknown as { name: string })?.name ?? "Unknown",
    seed: tt.seed,
  }));

  const playersById = new Map(
    (leaguePlayers ?? []).map(({ id, name }) => [id, { id, name, active: true }]),
  );

  // Keep assigned inactive players visible so commissioners can remove their teams.
  if (isCommissioner && assignments?.length) {
    const assignedPlayerIds = [
      ...new Set(assignments.map((assignment) => assignment.league_player_id)),
    ];
    const { data: assignedPlayers } = await supabase
      .from("league_player")
      .select("id, name, active")
      .eq("league_id", leagueId)
      .in("id", assignedPlayerIds);

    for (const { id, name, active } of assignedPlayers ?? []) {
      playersById.set(id, { id, name, active });
    }
  }

  const players = [...playersById.values()].sort(
    (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  );

  const initialAssignments = (assignments ?? []).map((a) => ({
    league_season_player_id: a.id,
    league_player_id: a.league_player_id,
    tournament_team_id: a.tournament_team_id,
  }));

  const initialScoring = (scoring ?? []).map((s) => ({
    seed: s.seed,
    points: s.points,
  }));

  return (
    <div className="flex min-w-0 flex-col gap-6 wrap-anywhere">
      <header className="space-y-4">
        <Button asChild variant="ghost" className="min-h-11 px-2">
          <Link href={`/leagues/${leagueId}/seasons/${season.id}`}>
            <ArrowLeft aria-hidden="true" />
            Back to season
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Season settings</h1>
      </header>
      <SettingsTabs
        teamsContent={
          <TeamAssignment
            leagueSeasonId={season.id}
            teams={teams}
            players={players}
            initialAssignments={initialAssignments}
            isCommissioner={isCommissioner}
          />
        }
        scoringContent={
          <ScoringTable
            leagueSeasonId={season.id}
            initialScoring={initialScoring}
            isCommissioner={isCommissioner}
          />
        }
      />
    </div>
  );
}

export default function SettingsPage({
  params,
}: {
  params: Promise<{ leagueId: string; seasonId: string }>;
}) {
  return (
    <Suspense>
      <SettingsContent params={params} />
    </Suspense>
  );
}
