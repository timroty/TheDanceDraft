"use client";

import type { TeamStatus } from "@/components/bracket/season-results";
import { cn } from "@/lib/utils";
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
  status?: TeamStatus;
};

type PlayerFilter = {
  id: string;
  name: string;
};

const statusLabels: Record<TeamStatus, string> = {
  champion: "Champion",
  eliminated: "Eliminated",
  "in-play": "Still in play",
  unavailable: "Status unavailable",
};

const statusFilters = [
  { value: "all", label: "All teams" },
  { value: "in-play", label: statusLabels["in-play"] },
  { value: "eliminated", label: statusLabels.eliminated },
] as const;

export function TeamList({
  teams,
  players,
  showTournamentStatus = false,
}: {
  teams: TeamData[];
  players: PlayerFilter[];
  showTournamentStatus?: boolean;
}) {
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<Set<string>>(
    new Set()
  );

  const [statusFilter, setStatusFilter] = useState<(typeof statusFilters)[number]["value"]>("all");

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

  const filteredTeams = teams.filter(
    (team) =>
      (isAllSelected || (team.player_id && selectedPlayerIds.has(team.player_id))) &&
      (!showTournamentStatus || statusFilter === "all" || team.status === statusFilter),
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
      <CardContent className={cn(
        "flex flex-col gap-4 px-4 pb-4 sm:px-6 sm:pb-6",
        !showTournamentStatus && "max-h-96 overflow-y-auto",
      )}>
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

        {showTournamentStatus && (
          <div role="group" aria-label="Tournament status" className="flex flex-wrap gap-2">
            {statusFilters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={statusFilter === value}
                className={badgeVariants({
                  variant: statusFilter === value ? "default" : "outline",
                  className: "cursor-pointer",
                })}
                onClick={() => setStatusFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className={cn(showTournamentStatus && "max-h-96 overflow-y-auto")}>
          <table className="w-full wrap-anywhere">
            <thead className={cn(showTournamentStatus && "sticky top-0 bg-card")}>
              <tr className="text-left text-sm text-muted-foreground">
                <th className="pr-2 pb-2">Team</th>
                <th className="w-px pr-2 pb-2 text-center whitespace-nowrap">Wins</th>
                <th className="w-px pr-2 pb-2 text-right whitespace-nowrap">Points</th>
                <th className="pb-2 text-right">Player</th>
              </tr>
            </thead>
            <tbody>
              {showTournamentStatus && sortedTeams.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-2 text-sm text-muted-foreground">No teams match these filters.</td>
                </tr>
              )}
              {sortedTeams.map((team) => (
                <tr
                  key={team.tournament_team_id}
                  className="border-t border-border"
                >
                  <td className="py-2 pr-2 font-medium">
                    {team.team_name}
                    {showTournamentStatus && (
                      <span className={cn(
                        "block font-normal",
                        team.status === "eliminated"
                          ? "text-[11px] leading-4 text-neutral-600 dark:text-neutral-400/85"
                          : "text-xs text-muted-foreground",
                      )}>
                        {statusLabels[team.status ?? "unavailable"]}
                      </span>
                    )}
                  </td>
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
        </div>
      </CardContent>
    </Card>
  );
}
