"use client";

import { useRef, useState, type TouchEvent } from "react";
import { GameCard } from "./game-card";
import { getInitialSeasonRound } from "./season-results";
import { ROUND_NAMES, type BracketData, type GameData } from "./types";

export function SeasonBracketMobile({ bracket }: { bracket: BracketData }) {
  const [selection, setSelection] = useState<number | null>(null);
  const section = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const round = selection ?? getInitialSeasonRound(bracket);
  const games = Object.values(bracket).filter((game) => game.round === round).sort((a, b) => a.slot - b.slot);
  const groups = new Map<string, GameData[]>();

  for (const game of games) {
    const region = round <= 4 ? game.region ?? "Region unavailable" : "";
    const group = groups.get(region) ?? [];
    group.push(game);
    groups.set(region, group);
  }

  function selectRound(next: number) {
    if (next < 1 || next > 6 || next === round) return;
    const top = section.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) {
      window.scrollBy({ top, behavior: "instant" });
    }
    setSelection(next);
  }

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.touches.length > 0) return;

    const touch = event.changedTouches[0];
    const x = touch.clientX - start.x;
    const y = touch.clientY - start.y;
    if (Math.abs(x) >= 48 && Math.abs(x) > Math.abs(y) * 1.5) {
      selectRound(round + (x < 0 ? 1 : -1));
    }
  }

  return (
    <div ref={section}>
      <div className="sticky top-0 z-10 bg-background pb-2">
        <select
          aria-label="Bracket round"
          className="min-h-11 w-full rounded border bg-background px-3 text-sm font-semibold"
          value={round}
          onChange={(event) => selectRound(Number(event.target.value))}
        >
          {Object.entries(ROUND_NAMES).map(([value, name]) => (
            <option key={value} value={value}>{name}</option>
          ))}
        </select>
      </div>
      <div
        className="flex flex-col gap-4 touch-pan-y touch-pinch-zoom"
        onTouchStart={startSwipe}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        {[...groups].map(([region, roundGames]) => (
          <div key={region} className="flex flex-col gap-3">
            {region && <h3 className="text-sm font-medium text-muted-foreground">{region}</h3>}
            {roundGames.map((game) => (
              <GameCard key={game.slot} game={game} presentation="season" className="w-full" />
            ))}
          </div>
        ))}
        {games.length === 0 && <p className="text-sm text-muted-foreground">No matchups available for this round.</p>}
      </div>
    </div>
  );
}
