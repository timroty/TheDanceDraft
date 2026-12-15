"use client";

import { useRef, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { GameCard } from "./game-card";
import { getSeasonBracketLayout, SEASON_CARD_HEIGHT, SEASON_CARD_STATUS_HEIGHT, SEASON_CARD_WIDTH } from "./season-bracket-layout";
import { ROUND_NAMES, type BracketData } from "./types";

const layout = getSeasonBracketLayout();
const roundHeaderHeight = 32;

export function SeasonBracketDesktop({ bracket }: { bracket: BracketData }) {
  const viewport = useRef<HTMLDivElement>(null);
  const regions = layout.regions.map(({ root, label }, index) => {
    const name = [root, ...Array.from({ length: 8 }, (_, offset) => root * 8 + offset)]
      .map((slot) => bracket[slot]?.region)
      .find(Boolean) ?? `Region ${index + 1}`;
    return { root, label, name };
  });

  function jump(left: number, top: number) {
    viewport.current?.scrollTo({ left, top });
  }

  function jumpToFinals() {
    const view = viewport.current;
    if (!view) return;
    const title = layout.cards.get(1)!;
    jump(title.x - view.clientWidth / 2, title.y - (view.clientHeight - roundHeaderHeight) / 2);
  }

  return (
    <>
      <div role="group" aria-label="Bracket shortcuts" className="mb-2 flex flex-wrap gap-2">
        {regions.map(({ root, label, name }) => (
          <Button key={root} type="button" variant="outline" size="sm" onClick={() => {
            const left = root < 6 ? 0 : layout.width - (viewport.current?.clientWidth ?? 0);
            jump(left, Math.max(0, label.y - 6));
          }}>
            {name}
          </Button>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={jumpToFinals}>
          Final Four &amp; championship
        </Button>
      </div>
      <div
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label="Tournament bracket"
        className="max-h-[75dvh] overflow-auto rounded border outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="sticky top-0 z-10 border-b bg-background" style={{ width: layout.width, height: roundHeaderHeight }}>
          {layout.rounds.map(({ round, x }) => (
            <div key={x} className="absolute top-2 -translate-x-1/2 whitespace-nowrap text-xs font-medium" style={{ left: x }}>
              {ROUND_NAMES[round]}
            </div>
          ))}
        </div>
        <div className="relative" style={{
          width: layout.width,
          height: layout.height,
          "--season-card-status-height": `${SEASON_CARD_STATUS_HEIGHT}px`,
        } as CSSProperties}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {layout.connections.flatMap(({ from, points }) =>
              points.slice(1).map((end, index) => {
                const start = points[index];
                return (
                  <div
                    key={`${from}-${index}`}
                    className="absolute bg-muted-foreground/50"
                    style={{
                      left: Math.min(start.x, end.x),
                      top: Math.min(start.y, end.y) - (start.y === end.y ? 0.5 : 0),
                      width: Math.abs(start.x - end.x) || 1,
                      height: Math.abs(start.y - end.y) || 1,
                    }}
                  />
                );
              }),
            )}
          </div>
          {regions.map(({ root, label, name }) => (
            <div key={root} className="absolute -translate-x-1/2 truncate text-center text-xs font-semibold" style={{ left: label.x, top: label.y, width: SEASON_CARD_WIDTH }} title={name}>
              {name}
            </div>
          ))}
          {[...layout.cards].sort(([a], [b]) => b - a).map(([slot, center]) => (
            <div
              key={slot}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: center.x, top: center.y, width: SEASON_CARD_WIDTH, height: SEASON_CARD_HEIGHT }}
            >
              <GameCard game={bracket[slot]} presentation="season" className="size-full" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
