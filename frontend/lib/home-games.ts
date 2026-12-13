import { personalGames, type Entry, type Game, type PersonalGame, type PickRow, type Side } from "@/lib/personal-games";
import type { Membership } from "@/lib/player-leagues";
import type { Season } from "@/lib/season-summary";
import { createClient } from "@/lib/supabase/server";

type Assignment = {
  league_season_id: string;
  league_player_id: string;
  tournament_team_id: string;
};

type GameRow = Pick<Game, "id" | "slot" | "round" | "status" | "detail"> & {
  tournament_id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  home_score: number | null;
  away_score: number | null;
};

type TeamRow = { id: string; seed: number; team: { name: string } | null };

// Leave room for three UUID lists in the game request URL.
function* batches<T>(items: T[]) {
  for (let i = 0; i < items.length; i += 40) yield items.slice(i, i + 40);
}

function gameDetail({ status, detail }: GameRow) {
  const value = detail?.trim();
  return status === 1 && value?.toLowerCase() === "scheduled" ? null : value || null;
}

async function pages<T>(
  fetchPage: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
) {
  const rows: T[] = [];
  const limit = 1000;
  for (let start = 0; ; start += limit) {
    const { data, error } = await fetchPage(start, start + limit - 1);
    if (error || !data) throw new Error("Could not load games", { cause: error });
    rows.push(...data);
    if (data.length < limit) return rows;
  }
}

export async function getHomeGames(
  members: Membership[],
  seasons: Season[],
  year: number,
): Promise<PersonalGame[]> {
  const membersByLeague = new Map<string, Membership[]>();
  for (const member of members) {
    const league = membersByLeague.get(member.leagueId) ?? [];
    league.push(member);
    membersByLeague.set(member.leagueId, league);
  }

  const entries: Entry[] = seasons.flatMap((season) =>
    (membersByLeague.get(season.leagueId) ?? []).map((member) => ({
      ...member,
      seasonId: season.id,
    })),
  );
  if (!entries.length) return [];

  const tournamentBySeason = new Map(seasons.map((s) => [s.id, s.tournamentId]));
  const years = new Map(seasons.map((s) => [s.tournamentId, s.year]));
  const supabase = await createClient();
  const picks: PickRow[] = [];
  const tournamentByTeam = new Map<string, string>();
  for (const batch of batches(entries)) {
    const rows = await pages((start, end) =>
      supabase
        .from("league_season_player")
        .select("league_season_id, league_player_id, tournament_team_id")
        .in("league_season_id", batch.map((entry) => entry.seasonId))
        .in("league_player_id", batch.map((entry) => entry.playerId))
        .order("id")
        .range(start, end)
        .overrideTypes<Assignment[], { merge: false }>(),
    );
    for (const row of rows) {
      const { league_season_id: seasonId, league_player_id: playerId, tournament_team_id: teamId } = row;
      // The two IN filters also admit cross-league combinations.
      if (!batch.some((entry) => entry.seasonId === seasonId && entry.playerId === playerId)) continue;
      picks.push({ seasonId, playerId, teamId });
      tournamentByTeam.set(teamId, tournamentBySeason.get(seasonId)!);
    }
  }

  const games = new Map<string, GameRow>();
  const teamIds = new Set<string>();
  for (const batch of batches([...tournamentByTeam])) {
    const ids = batch.map(([id]) => id).join(",");
    const tournaments = new Set(batch.map(([, tournament]) => tournament));
    const rows = await pages((start, end) =>
      supabase
        .from("game")
        .select("id, tournament_id, slot, round, status, detail, home_team_id, away_team_id, home_score, away_score")
        .in("tournament_id", [...tournaments])
        .in("status", [1, 2])
        .or(`home_team_id.in.(${ids}),away_team_id.in.(${ids})`)
        .order("id")
        .range(start, end)
        .overrideTypes<GameRow[], { merge: false }>(),
    );
    for (const row of rows) {
      // Both sides can be drafted in separate batches while a game goes live.
      if (games.get(row.id)?.status === 2 && row.status === 1) continue;
      games.set(row.id, row);
      if (row.home_team_id) teamIds.add(row.home_team_id);
      if (row.away_team_id) teamIds.add(row.away_team_id);
    }
  }

  const teams = new Map<string, TeamRow>();
  for (const batch of batches([...teamIds])) {
    const { data, error } = await supabase
      .from("tournament_team")
      .select("id, seed, team(name)")
      .in("id", batch)
      .overrideTypes<TeamRow[], { merge: false }>();
    if (error || !data) throw new Error("Could not load teams", { cause: error });
    for (const team of data) teams.set(team.id, team);
  }

  function side(id: string | null, score: number | null): Side | null {
    if (!id) return null;
    const team = teams.get(id);
    if (!team?.team) throw new Error("Missing tournament team");
    return { id, name: team.team.name, seed: team.seed, score };
  }

  const normalized = [...games.values()].map((row) => ({
    id: row.id,
    year: years.get(row.tournament_id)!,
    status: row.status,
    round: row.round,
    slot: row.slot,
    detail: gameDetail(row),
    home: side(row.home_team_id, row.home_score),
    away: side(row.away_team_id, row.away_score),
  }));
  return personalGames(normalized, picks, entries, year);
}
