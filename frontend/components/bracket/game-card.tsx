import { cn } from "@/lib/utils";
import { getFinalWinner, isLiveGame } from "./season-results";
import type { GameData, TeamInGame } from "./types";

function PlayerAvatar({ team, className, fallbackClassName, lazy }: {
  team: TeamInGame;
  className: string;
  fallbackClassName?: string;
  lazy?: boolean;
}) {
  const shape = cn("shrink-0 rounded-full", className);
  if (team.playerProfilePic) {
    return (
      <img
        src={team.playerProfilePic}
        alt=""
        loading={lazy ? "lazy" : undefined}
        className={cn(shape, "object-cover")}
      />
    );
  }

  if (!team.playerName) return <div className={shape} aria-hidden="true" />;
  return (
    <div
      className={cn(shape, "grid place-items-center bg-muted text-[10px] font-medium", fallbackClassName)}
      aria-hidden="true"
    >
      {team.playerName.charAt(0).toUpperCase()}
    </div>
  );
}

function TeamRow({
  team,
  isWinner,
  showScore,
  showPoints,
}: {
  team: TeamInGame | null;
  isWinner: boolean;
  showScore: boolean;
  showPoints: boolean;
}) {
  if (!team) {
    return (
      <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-muted-foreground">
        <div className="size-6" />
        <span className="flex-1">TBD</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-2 px-2 py-1.5 text-xs",
        isWinner && "font-semibold bg-accent/50",
        !isWinner && showScore && "text-muted-foreground",
      )}
    >
      <PlayerAvatar team={team} className="mt-0.5 size-6" />

      {/* Text block */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Line 1: player name + score */}
        <div className="flex items-center justify-between gap-1">
          <span className="truncate">
            {team.playerName ?? "—"}
          </span>
          {showScore && (
            <span className="tabular-nums shrink-0">
              {team.score ?? ""}
            </span>
          )}
        </div>
        {/* Line 2: seed + team name + points */}
        <div className="flex items-center justify-between gap-1 text-[10px] text-muted-foreground">
          <span className="truncate">
            ({team.seed}) {team.teamName}
          </span>
          {showPoints && team.pointsPerWin != null && team.playerName != null && (
            <span className="shrink-0 tabular-nums">
              +{team.pointsPerWin} pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function isTeamWinner(game: GameData, team: "home" | "away"): boolean {
  if (game.status !== 3) return false;
  if (game.homeTeam?.score == null || game.awayTeam?.score == null) return false;
  if (team === "home") return game.homeTeam.score > game.awayTeam.score;
  return game.awayTeam.score > game.homeTeam.score;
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
              {(team.playerName || team.playerProfilePic) && (
                <PlayerAvatar
                  team={team}
                  className="size-5 md:size-4"
                  fallbackClassName="bg-neutral-600 text-white dark:bg-neutral-400 dark:text-neutral-950"
                  lazy
                />
              )}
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

function SeasonGameCard({ game, className }: { game?: GameData; className?: string }) {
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

export function GameCard(props:
  | { game: GameData; className?: string; presentation?: undefined }
  | { game?: GameData; className?: string; presentation: "season" }
) {
  if (props.presentation === "season") return <SeasonGameCard {...props} />;

  const { game, className } = props;
  const showScore = game.status >= 2;
  const gameFinished = game.status === 3;
  const isInProgress = isLiveGame(game);

  return (
    <div className={cn(
      "rounded border border-border bg-card text-card-foreground",
      isInProgress
        ? "shadow-[0_0_8px_rgba(239,68,68,0.5)]"
        : "shadow-xs",
      className ?? "w-52"
    )}>
      <TeamRow
        team={game.homeTeam}
        isWinner={isTeamWinner(game, "home")}
        showScore={showScore}
        showPoints={gameFinished ? isTeamWinner(game, "home") : true}
      />
      <div className="border-t border-border" />
      <TeamRow
        team={game.awayTeam}
        isWinner={isTeamWinner(game, "away")}
        showScore={showScore}
        showPoints={gameFinished ? isTeamWinner(game, "away") : true}
      />
      {game.detail && (
        <div className={cn("border-t border-border px-2 py-0.5 text-center text-[10px]", isInProgress ? "text-rose-500" : "text-muted-foreground")}>
          {game.detail}
        </div>
      )}
    </div>
  );
}
