import type { Membership } from "@/lib/player-leagues";
import {
  summarize,
  type Season,
  type Standing,
  type Summary,
} from "@/lib/season-summary";
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

type SeasonRow = {
  id: string;
  league_id: string;
  tournament_id: string;
  tournament: { year: number };
};

type StandingRow = Standing & { league_season_id: string };

export class SeasonLoadError extends Error {}

const queryBatchSize = 100;
const pageSize = 1000; // Matches the Supabase API row limit.

async function loadRows<T>(
  ids: string[],
  message: string,
  fetchPage: (
    ids: string[],
    start: number,
    end: number,
  ) => PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<T[]> {
  const rows: T[] = [];

  // Bound the length of the ID filter in each request URL.
  for (let offset = 0; offset < ids.length; offset += queryBatchSize) {
    const idBatch = ids.slice(offset, offset + queryBatchSize);
    for (let start = 0; ; start += pageSize) {
      const { data, error } = await fetchPage(idBatch, start, start + pageSize - 1);
      if (error || data === null) {
        throw new SeasonLoadError(message, { cause: error });
      }

      rows.push(...data);
      if (data.length < pageSize) break;
    }
  }

  return rows;
}

const loadSeasons = cache(async (...leagueIds: string[]): Promise<Season[]> => {
  const supabase = await createClient();
  const data = await loadRows(
    leagueIds,
    "Could not load league seasons",
    (ids, start, end) =>
      supabase
        .from("league_season")
        .select("id, league_id, tournament_id, tournament!inner(year)")
        .in("league_id", ids)
        .order("id")
        .range(start, end)
        .overrideTypes<SeasonRow[], { merge: false }>(),
  );

  return data
    .map(({ id, league_id, tournament_id, tournament }) => ({
      id,
      leagueId: league_id,
      tournamentId: tournament_id,
      year: tournament.year,
    }))
    .sort((a, b) => b.year - a.year);
});

export async function getSeasons(leagueIds: string[]): Promise<Season[]> {
  if (leagueIds.length === 0) return [];
  return loadSeasons(...[...new Set(leagueIds)].sort());
}

export async function getSummaries(
  members: Membership[],
  seasons: Season[],
): Promise<Map<string, Summary[]>> {
  const seasonsByLeague = new Map<string, Season[]>(
    members.map(({ leagueId }) => [leagueId, []]),
  );
  const leagueBySeason = new Map<string, string>();

  for (const season of seasons) {
    const leagueSeasons = seasonsByLeague.get(season.leagueId);
    if (leagueSeasons) {
      leagueSeasons.push(season);
      leagueBySeason.set(season.id, season.leagueId);
    }
  }

  const standingsByLeague = new Map<string, StandingRow[]>();
  if (leagueBySeason.size > 0) {
    const supabase = await createClient();
    const data = await loadRows(
      [...leagueBySeason.keys()],
      "Could not load season standings",
      (ids, start, end) =>
        supabase
          .from("league_season_standings")
          .select("league_season_id, league_player_id, total_score, total_wins")
          .in("league_season_id", ids)
          .order("league_season_id")
          .order("league_player_id")
          .range(start, end)
          .overrideTypes<StandingRow[], { merge: false }>(),
    );

    for (const row of data) {
      const leagueId = leagueBySeason.get(row.league_season_id);
      if (leagueId === undefined) continue;

      const standings = standingsByLeague.get(leagueId) ?? [];
      standings.push(row);
      standingsByLeague.set(leagueId, standings);
    }
  }

  return new Map(
    members.map(({ leagueId, playerId }) => [
      leagueId,
      summarize(
        seasonsByLeague.get(leagueId) ?? [],
        standingsByLeague.get(leagueId) ?? [],
        playerId,
      ),
    ]),
  );
}
