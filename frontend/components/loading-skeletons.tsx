import { SeasonRowsSkeleton } from "@/components/season-rows";
import { Skeleton } from "@/components/ui/skeleton";

export function HomeGamesSkeleton() {
  return (
    <section aria-labelledby="games-loading-heading" className="flex flex-col gap-4">
      <h2 id="games-loading-heading" className="text-2xl font-bold">
        Your teams in action
      </h2>
      <p role="status" className="sr-only">Loading your games…</p>
      <div aria-hidden="true" className="flex gap-3 overflow-hidden rounded-lg">
        {[0, 1].map((card) => (
          <div
            key={card}
            className="shrink-0 basis-[90%] space-y-3 rounded-lg border p-4 md:basis-[calc(50%-0.375rem)]"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomeStandingsSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">Loading your season standings…</p>
      <SeasonRowsSkeleton />
    </>
  );
}

export function HomePageSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">Loading Home…</p>
      <div aria-hidden="true" className="flex flex-col gap-8">
        <HomeGamesSkeleton />
        <div className="flex flex-col gap-4">
          <div className="text-2xl font-bold">Your season</div>
          <SeasonRowsSkeleton />
        </div>
      </div>
    </div>
  );
}

export function LeagueSeasonsSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">Loading league seasons…</p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-4 rounded-lg border border-border p-4 sm:p-6">
          <Skeleton className="my-1 h-5 w-16" />
          <div className="grid w-full max-w-xs grid-cols-3 gap-3">
            {["Place", "Wins", "Points"].map((label) => (
              <div key={label} className="space-y-1">
                <p className="text-sm text-muted-foreground">{label}</p>
                <Skeleton className="h-5 w-8" />
              </div>
            ))}
          </div>
          <Skeleton className="h-11 w-52 max-w-full" />
        </div>
        <div className="space-y-3">
          <div className="text-lg font-semibold">Past seasons</div>
          <SeasonRowsSkeleton labelHeading="Year" rowCount={2} />
        </div>
      </div>
    </>
  );
}

export function LeaguePageSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <p role="status" className="sr-only">Loading league overview…</p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="space-y-3">
          <Skeleton className="my-1 h-6 w-56 max-w-full" />
          <div className="flex h-11 items-center gap-4 border-b border-border px-2">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-14" />
          </div>
        </div>
        <LeagueSeasonsSkeleton />
      </div>
    </div>
  );
}
