export type Side = {
  id: string;
  name: string;
  seed: number;
  score: number | null;
};

export type Game = {
  id: string;
  year: number;
  status: number;
  round: number;
  slot: number;
  detail: string | null;
  home: Side | null;
  away: Side | null;
};

export type PickRow = {
  seasonId: string;
  playerId: string;
  teamId: string;
};

export type Entry = {
  seasonId: string;
  playerId: string;
  leagueId: string;
  name: string;
};

export type PersonalGame = Game & {
  homeLeagues: Entry[];
  awayLeagues: Entry[];
};

export function personalGames(
  games: Game[],
  picks: PickRow[],
  entries: Entry[],
  year: number,
): PersonalGame[] {
  const entriesByPair = new Map<string, Entry>();
  for (const entry of entries) {
    entriesByPair.set(JSON.stringify([entry.seasonId, entry.playerId]), entry);
  }

  const leaguesByTeam = new Map<string, Map<string, Entry>>();
  for (const pick of picks) {
    const entry = entriesByPair.get(JSON.stringify([pick.seasonId, pick.playerId]));
    if (!entry) continue;

    let leagues = leaguesByTeam.get(pick.teamId);
    if (!leagues) {
      leagues = new Map();
      leaguesByTeam.set(pick.teamId, leagues);
    }
    if (!leagues.has(entry.leagueId)) leagues.set(entry.leagueId, entry);
  }

  const selected = new Map<string, PersonalGame>();
  for (const game of games) {
    const eligible = game.status === 2 || (game.status === 1 && game.year >= year);
    if (!eligible || selected.has(game.id)) continue;

    const homeLeagues = game.home ? leaguesByTeam.get(game.home.id) : undefined;
    const awayLeagues = game.away ? leaguesByTeam.get(game.away.id) : undefined;
    if (!homeLeagues && !awayLeagues) continue;

    selected.set(game.id, {
      ...game,
      homeLeagues: homeLeagues ? [...homeLeagues.values()] : [],
      awayLeagues: awayLeagues ? [...awayLeagues.values()] : [],
    });
  }

  return [...selected.values()].sort(
    (a, b) =>
      b.status - a.status ||
      a.round - b.round ||
      a.slot - b.slot ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}
