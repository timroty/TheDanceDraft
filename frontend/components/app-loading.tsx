"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import { Suspense } from "react";

import { AnnouncedFallback } from "@/components/loading-announcements";
import { HomePageSkeleton, LeaguePageSkeleton } from "@/components/loading-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

function NavigationStatus() {
  const message = "Loading navigation…";

  return (
    <AnnouncedFallback message={message}>
      <p className="p-5 text-sm text-muted-foreground">{message}</p>
    </AnnouncedFallback>
  );
}

function RouteLoading() {
  const segments = useSelectedLayoutSegments();
  const isHome = segments.length === 1 && segments[0] === "home";
  const isLeagueOverview = segments.length === 2 && segments[0] === "leagues";

  if (!isHome && !isLeagueOverview) {
    return <NavigationStatus />;
  }

  return (
    <div className="flex min-h-dvh">
      <div
        aria-hidden="true"
        className="hidden w-64 shrink-0 space-y-5 border-r bg-background p-4 min-[1024px]:block"
      >
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden="true"
          className="flex h-[53px] items-center border-b px-3 min-[1024px]:hidden"
        >
          <Skeleton className="ml-2.5 size-6" />
        </div>
        <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col p-5">
          <AnnouncedFallback message={isHome ? "Loading Home…" : "Loading league overview…"}>
            {isHome ? <HomePageSkeleton /> : <LeaguePageSkeleton />}
          </AnnouncedFallback>
        </main>
      </div>
    </div>
  );
}

export function AppLoading() {
  return (
    <Suspense fallback={<NavigationStatus />}>
      <RouteLoading />
    </Suspense>
  );
}
