import { cn } from "@/lib/utils";
import { getFinalWinner, isLiveGame } from "./season-results";
import type { GameData, TeamInGame } from "./types";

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
      {/* Avatar */}
      {team.playerProfilePic ? (
        <img
          src={team.playerProfilePic}
          alt=""
          className="size-6 rounded-full object-cover shrink-0 mt-0.5"
        />
      ) : team.playerName ? (
        <div className="size-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium shrink-0 mt-0.5">
          {team.playerName.charAt(0).toUpperCase()}
        </div>
      ) : (
        <div className="size-6 shrink-0" />
      )}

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
    <div className={cn("flex min-h-7 flex-1 flex-col justify-center border-b px-2", won && "bg-accent font-semibold")}>
      <div className="flex items-baseline justify-between gap-1 text-sm leading-4 md:text-xs md:leading-[14px]">
        <span className="truncate" title={team?.teamName}>
          {team ? `(${team.seed}) ${team.teamName}` : "TBD"}
        </span>
        <span className="shrink-0 tabular-nums">{team?.score ?? "—"}</span>
      </div>
      <div className="flex justify-between gap-1 text-xs leading-4 text-muted-foreground md:text-[10px] md:leading-3">
        <span className="truncate" title={team?.playerName ?? undefined}>
          {team ? team.playerName ?? "Undrafted" : "\u00a0"}
        </span>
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
        "flex h-5 shrink-0 items-center gap-1 px-2 text-xs text-muted-foreground md:h-4 md:text-[10px]",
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
