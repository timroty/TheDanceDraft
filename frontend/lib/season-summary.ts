export type Standing = {
  league_player_id: string;
  total_score: number;
  total_wins: number;
};

export type Season = {
  id: string;
  leagueId: string;
  tournamentId: string;
  year: number;
};

export type Summary = Season & {
  place: number | null;
  wins: number | null;
  points: number | null;
};

export function rank<T extends Standing>(
  rows: readonly T[],
): (T & { place: number })[] {
  const sorted = [...rows].sort(
    (a, b) => b.total_score - a.total_score || b.total_wins - a.total_wins,
  );
  let place = 0;

  return sorted.map((row, index) => {
    const previous = sorted[index - 1];
    if (
      !previous ||
      row.total_score !== previous.total_score ||
      row.total_wins !== previous.total_wins
    ) {
      place = index + 1;
    }

    return { ...row, place };
  });
}

export function summarize(
  seasons: Season[],
  rows: (Standing & { league_season_id: string })[],
  playerId: string,
): Summary[] {
  const rowsBySeason = new Map<string, Standing[]>();
  for (const row of rows) {
    const seasonRows = rowsBySeason.get(row.league_season_id);
    if (seasonRows) {
      seasonRows.push(row);
    } else {
      rowsBySeason.set(row.league_season_id, [row]);
    }
  }

  return [...seasons].sort((a, b) => b.year - a.year).map((season) => {
    const standing = rank(rowsBySeason.get(season.id) ?? []).find(
      (row) => row.league_player_id === playerId,
    );

    return {
      ...season,
      place: standing?.place ?? null,
      wins: standing?.total_wins ?? null,
      points: standing?.total_score ?? null,
    };
  });
}
