import { SeasonOverview } from "@/components/season-overview";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Settings } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function SeasonContent({
  params,
}: {
  params: Promise<{ leagueId: string; seasonId: string }>;
}) {
  const { leagueId, seasonId } = await params;
  const supabase = await createClient();

  const { data: season } = await supabase
    .from("league_season")
    .select("id, tournament_id, tournament(year), league(name)")
    .eq("id", seasonId)
    .eq("league_id", leagueId)
    .single();

  if (!season) {
    notFound();
  }

  const leagueName =
    (season.league as unknown as { name: string })?.name ?? "League";
  const year =
    (season.tournament as unknown as { year: number })?.year ?? null;

  return (
    <SeasonOverview
      seasonId={season.id}
      tournamentId={season.tournament_id}
      leagueName={leagueName}
      year={year}
      actions={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button asChild variant="ghost" className="min-h-11 px-2">
            <Link href={`/leagues/${leagueId}`}>
              <ArrowLeft aria-hidden="true" />
              League overview
            </Link>
          </Button>
          <Button asChild variant="outline" className="min-h-11 px-2">
            <Link href={`/leagues/${leagueId}/seasons/${season.id}/settings`}>
              <Settings aria-hidden="true" />
              Season settings
            </Link>
          </Button>
        </div>
      }
    />
  );
}

export default function SeasonPage({
  params,
}: {
  params: Promise<{ leagueId: string; seasonId: string }>;
}) {
  return (
    <Suspense>
      <SeasonContent params={params} />
    </Suspense>
  );
}
