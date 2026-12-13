"use client";

import { ROUND_NAMES } from "@/components/bracket/types";
import { Button } from "@/components/ui/button";
import type { Entry, PersonalGame, Side } from "@/lib/personal-games";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

const RefreshContext = createContext<{ pending: boolean; refresh: () => void } | null>(null);

export function HomeRefresh({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const refreshing = useRef(false);

  useEffect(() => {
    if (!pending) refreshing.current = false;
  }, [pending]);

  const refresh = useCallback(() => {
    // A second visibility or click event can precede the pending render.
    if (refreshing.current) return;
    refreshing.current = true;
    startTransition(() => router.refresh());
  }, [router]);

  return <RefreshContext value={{ pending, refresh }}>{children}</RefreshContext>;
}

export function HomeRetry({ children }: { children: ReactNode }) {
  const { pending, refresh } = useContext(RefreshContext)!;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert" className="text-sm text-muted-foreground">{children}</p>
      <Button variant="outline" disabled={pending} onClick={refresh}>Retry</Button>
    </div>
  );
}

function Team({ side, leagues, live }: { side: Side | null; leagues: Entry[]; live: boolean }) {
  if (!side) return <p className="text-muted-foreground">TBD</p>;
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div className="min-w-0 wrap-anywhere">
        <p className={leagues.length ? "font-semibold" : undefined}>
          <span className="text-sm text-muted-foreground">#{side.seed}</span> {side.name}
        </p>
        {leagues.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Your pick · {leagues.map(({ name }) => name).join(", ")}
          </p>
        )}
      </div>
      {live && <span className="font-semibold tabular-nums">{side.score ?? "—"}</span>}
    </div>
  );
}

export function HomeGames({ games }: { games: PersonalGame[] | null }) {
  const [expanded, setExpanded] = useState(false);
  const { pending, refresh } = useContext(RefreshContext)!;

  useEffect(() => {
    if (!games?.length || pending) return;
    function refreshIfVisible() {
      if (document.visibilityState === "visible") refresh();
    }

    const timer = document.visibilityState === "visible"
      ? window.setTimeout(refreshIfVisible, 120000)
      : undefined;

    function visibilityChanged() {
      window.clearTimeout(timer);
      refreshIfVisible();
    }

    document.addEventListener("visibilitychange", visibilityChanged);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, [games, pending, refresh]);

  if (games?.length === 0) return null;
  const showYear = games?.some((game) => game.year !== games[0].year);
  return (
    <section aria-labelledby="games-heading" className="flex flex-col gap-4">
      <h2 id="games-heading" className="text-2xl font-bold">Your teams in action</h2>
      {games === null ? (
        <HomeRetry>Could not load your games.</HomeRetry>
      ) : (
        <div id="home-games" className="grid gap-3 md:grid-cols-2">
          {(expanded ? games : games.slice(0, 2)).map((game) => {
            const live = game.status === 2;
            return (
              <article key={game.id} className="min-w-0 space-y-3 rounded-lg border p-4">
                <p className="wrap-anywhere text-sm text-muted-foreground">
                  {showYear && `${game.year} · `}
                  <span className="font-medium text-foreground">{live ? "Live" : "Upcoming"}</span>
                  {" · "}{game.detail || ROUND_NAMES[game.round] || `Round ${game.round}`}
                </p>
                <Team side={game.away} leagues={game.awayLeagues} live={live} />
                <Team side={game.home} leagues={game.homeLeagues} live={live} />
              </article>
            );
          })}
        </div>
      )}
      {games && games.length > 2 && (
        <Button
          className="self-start"
          variant="outline"
          aria-expanded={expanded}
          aria-controls="home-games"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show fewer" : "Show all"}
        </Button>
      )}
    </section>
  );
}
