"use client";

import { badgeVariants } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useState } from "react";

type TeamData = {
  tournament_team_id: string;
  team_name: string;
  seed: number;
  wins: number;
  total_points: number;
  player_name: string | null;
  player_id: string | null;
};

type PlayerFilter = {
  id: string;
  name: string;
};

export function TeamList({
  teams,
  players,
}: {
  teams: TeamData[];
  players: PlayerFilter[];
}) {
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<Set<string>>(
    new Set()
  );

  const isAllSelected = selectedPlayerIds.size === 0;

  function togglePlayer(playerId: string) {
    setSelectedPlayerIds((prev) => {
      const next = new Set(prev);
      if (next.has(playerId)) {
        next.delete(playerId);
      } else {
        next.add(playerId);
      }
      return next;
    });
  }

  function selectAll() {
    setSelectedPlayerIds(new Set());
  }

  const filteredTeams = isAllSelected
    ? teams
    : teams.filter(
        (t) => t.player_id && selectedPlayerIds.has(t.player_id)
      );

  const sortedTeams = [...filteredTeams].sort((a, b) => {
    if (b.total_points !== a.total_points) return b.total_points - a.total_points;
    return a.seed - b.seed;
  });

  return (
    <Card className="min-w-0 border-none">
      <CardHeader className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold leading-none tracking-tight">Teams</h2>
      </CardHeader>
      <CardContent className="flex max-h-96 flex-col gap-4 overflow-y-auto px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={isAllSelected}
            className={badgeVariants({
              variant: isAllSelected ? "default" : "outline",
              className: "cursor-pointer",
            })}
            onClick={selectAll}
          >
            All
          </button>
          {players.map((player) => (
            <button
              key={player.id}
              type="button"
              aria-pressed={selectedPlayerIds.has(player.id)}
              className={badgeVariants({
                variant: selectedPlayerIds.has(player.id) ? "default" : "outline",
                className: "max-w-full cursor-pointer text-left",
              })}
              onClick={() => togglePlayer(player.id)}
            >
              <span className="min-w-0 wrap-anywhere">{player.name}</span>
            </button>
          ))}
        </div>

        <table className="w-full wrap-anywhere">
          <thead>
            <tr className="text-left text-sm text-muted-foreground">
              <th className="pr-2 pb-2">Team</th>
              <th className="w-px pr-2 pb-2 text-center whitespace-nowrap">Wins</th>
              <th className="w-px pr-2 pb-2 text-right whitespace-nowrap">Points</th>
              <th className="pb-2 text-right">Player</th>
            </tr>
          </thead>
          <tbody>
            {sortedTeams.map((team) => (
              <tr
                key={team.tournament_team_id}
                className="border-t border-border"
              >
                <td className="py-2 pr-2 font-medium">{team.team_name}</td>
                <td className="py-2 pr-2 text-center tabular-nums">{team.wins}</td>
                <td className="py-2 pr-2 text-right tabular-nums">{team.total_points}</td>
                <td className="py-2 text-right">
                  {team.player_name ?? (
                    <span className="text-muted-foreground">Undrafted</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
