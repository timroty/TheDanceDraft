import type { BracketData, GameData, TeamInGame } from "./types";

export type TeamStatus = "champion" | "eliminated" | "in-play" | "unavailable";

export function getFinalWinner(game: GameData): TeamInGame | null {
  const { homeTeam, awayTeam } = game;
  if (game.status !== 3 || homeTeam?.score == null || awayTeam?.score == null ||
      homeTeam.score === awayTeam.score) {
    return null;
  }

  return homeTeam.score > awayTeam.score ? homeTeam : awayTeam;
}

export function getTeamStatuses(
  teamIds: readonly string[],
  bracket: BracketData | null,
): Map<string, TeamStatus> {
  const champion = bracket?.[1] && getFinalWinner(bracket[1]);
  const losses = new Set<string>();
  const latest = new Map<string, { round: number; inPlay: boolean }>();

  for (const game of Object.values(bracket ?? {})) {
    const winner = getFinalWinner(game);
    for (const team of [game.homeTeam, game.awayTeam]) {
      if (!team) continue;
      const id = team.tournamentTeamId;
      const won = winner?.tournamentTeamId === id;
      if (winner && !won) losses.add(id);

      if (game.round > (latest.get(id)?.round ?? 0)) {
        latest.set(id, {
          round: game.round,
          inPlay: game.status === 1 || game.status === 2 || won,
        });
      }
    }
  }

  const statuses = new Map<string, TeamStatus>();
  for (const id of teamIds) {
    let status: TeamStatus = "unavailable";
    if (id === champion?.tournamentTeamId) status = "champion";
    else if (losses.has(id)) status = "eliminated";
    else if (!champion && latest.get(id)?.inPlay) status = "in-play";
    statuses.set(id, status);
  }
  return statuses;
}
