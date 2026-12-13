"use client";

import { Button } from "@/components/ui/button";
import type { Membership } from "@/lib/player-leagues";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Home, Laptop, LogOut, Moon, Sun, Trophy } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

const linkClassName =
  "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring";

export function NavMenu({
  leagues,
  onNavigate,
  membershipUnavailable,
}: {
  leagues: Membership[];
  onNavigate?: () => void;
  membershipUnavailable?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [retrying, startRetry] = useTransition();
  const homeActive = pathname === "/home";
  const leagueLinks = [...new Map(leagues.map((league) => [league.leagueId, league])).values()];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Use the same initial theme label on the server and client.
    setMounted(true);
  }, []);

  const activeTheme = mounted ? theme : "system";
  const ThemeIcon =
    activeTheme === "light" ? Sun : activeTheme === "dark" ? Moon : Laptop;
  const themeLabel =
    activeTheme === "light" ? "Light" : activeTheme === "dark" ? "Dark" : "System";

  const cycleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const logout = async () => {
    onNavigate?.();
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
    router.push("/auth/login");
  };

  return (
    <nav aria-label="Main navigation" className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-3 pt-3">
        <Link
          href="/home"
          onNavigate={onNavigate}
          className={cn(linkClassName, "w-fit text-base font-semibold")}
        >
          TheDanceDraft
        </Link>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
        <Link
          href="/home"
          onNavigate={onNavigate}
          aria-current={homeActive ? "page" : undefined}
          className={cn(linkClassName, homeActive && "bg-accent font-medium")}
        >
          <Home
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          Home
        </Link>
        {leagueLinks.length > 0 && (
          <ul className="mt-4 space-y-1 border-t pt-4">
            {leagueLinks.map(({ leagueId, name }) => {
              const href = `/leagues/${leagueId}`;
              const current =
                pathname === href
                  ? "page"
                  : pathname.startsWith(`${href}/`)
                    ? "location"
                    : undefined;

              return (
                <li key={leagueId}>
                  <Link
                    href={href}
                    onNavigate={onNavigate}
                    aria-current={current}
                    className={cn(linkClassName, current && "bg-accent font-medium")}
                  >
                    <Trophy
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 wrap-anywhere">{name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {membershipUnavailable && (
          <div className="mt-4 space-y-2 border-t px-3 pt-4 text-sm">
            <p role="status" className="text-muted-foreground">
              Could not load leagues.
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={retrying}
              onClick={() => startRetry(() => router.refresh())}
            >
              {retrying ? "Retrying…" : "Retry"}
            </Button>
          </div>
        )}
      </div>
      <div className="shrink-0 space-y-1 border-t p-3">
        <Button
          type="button"
          variant="ghost"
          className="h-11 w-full justify-start gap-3 px-3"
          onClick={cycleTheme}
        >
          <ThemeIcon className="text-muted-foreground" aria-hidden="true" />
          Theme<span className="ml-auto text-muted-foreground">{themeLabel}</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="h-11 w-full justify-start gap-3 px-3"
          onClick={logout}
        >
          <LogOut className="text-muted-foreground" aria-hidden="true" />
          Logout
        </Button>
      </div>
    </nav>
  );
}
