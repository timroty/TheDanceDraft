import { cn } from "@/lib/utils";
import { getFinalWinner, isLiveGame } from "./season-results";
import type { GameData, TeamInGame } from "./types";

function PlayerAvatar({ team }: { team: TeamInGame }) {
  const shape = "size-5 shrink-0 rounded-full md:size-4";
  if (team.playerProfilePic) {
    return (
      <img
        src={team.playerProfilePic}
        alt=""
        loading="lazy"
        className={cn(shape, "object-cover")}
      />
    );
  }

  if (!team.playerName) return null;
  return (
    <div
      className={cn(shape, "grid place-items-center bg-neutral-600 text-[10px] font-medium text-white dark:bg-neutral-400 dark:text-neutral-950")}
      aria-hidden="true"
    >
      {team.playerName.charAt(0).toUpperCase()}
    </div>
  );
}

function SeasonTeamRow({ team, won, showPoints }: {
  team?: TeamInGame | null;
  won: boolean;
  showPoints: boolean;
}) {
  return (
    <div className={cn(
      "flex flex-1 flex-col justify-center gap-y-[3px] border-b px-2 py-1.5 md:gap-y-0.5 md:py-1",
      won && "bg-accent font-semibold",
    )}>
      <div className="flex items-baseline justify-between gap-1 text-sm leading-4 md:text-xs md:leading-[14px]">
        <div className="flex min-w-0 items-baseline gap-1">
          <span className="w-6 shrink-0 text-center tabular-nums md:w-5">
            {team && `(${team.seed})`}
          </span>
          <span className="truncate" title={team?.teamName}>{team?.teamName ?? "TBD"}</span>
        </div>
        <span className="shrink-0 tabular-nums">{team?.score ?? "—"}</span>
      </div>
      <div className="flex min-h-5 items-center justify-between gap-1 text-xs leading-4 text-muted-foreground md:min-h-4 md:text-[10px] md:leading-3">
        {team && (
          <div className="flex min-w-0 items-center gap-1">
            <div className="flex w-6 shrink-0 justify-center md:w-5">
              <PlayerAvatar team={team} />
            </div>
            <span className="truncate" title={team.playerName ?? undefined}>
              {team.playerName ?? "Undrafted"}
            </span>
          </div>
        )}
        {showPoints && team?.playerName && team.pointsPerWin != null && (
          <span className="shrink-0 tabular-nums">+{team.pointsPerWin} pts</span>
        )}
      </div>
    </div>
  );
}

export function GameCard({ game, className }: { game?: GameData; className?: string }) {
  const live = game !== undefined && isLiveGame(game);
  const final = game?.status === 3;
  const winner = game ? getFinalWinner(game) : null;
  const detail = game?.detail;
  const label = live ? "Live" : final ? "Final" : game ? "Scheduled" : "";
  const displayDetail = detail && detail.toLowerCase() !== label.toLowerCase() ? detail : null;

  return (
    <div className={cn("flex flex-col overflow-hidden rounded border bg-card text-card-foreground shadow-xs", className)}>
      {[game?.homeTeam, game?.awayTeam].map((team, index) => {
        const won = winner !== null && team === winner;
        return <SeasonTeamRow key={index} team={team} won={won} showPoints={won || !final} />;
      })}
      <div className={cn(
        "flex h-[var(--season-card-status-height,1.25rem)] shrink-0 items-center gap-1 px-2 text-xs text-muted-foreground md:text-[10px]",
        live && "font-semibold text-rose-700 dark:text-rose-300",
      )}>
        {live && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current motion-safe:animate-pulse" />}
        {label && <span className="shrink-0">{label}</span>}
        {displayDetail && <span className="truncate" title={displayDetail}>{displayDetail}</span>}
      </div>
    </div>
  );
}
