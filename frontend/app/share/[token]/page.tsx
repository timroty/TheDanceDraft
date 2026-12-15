import { SeasonOverview } from "@/components/season-overview";
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function ShareContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: leagueSeason } = await supabase
    .from("league_season")
    .select("id, tournament_id, league(name), tournament(year)")
    .eq("share_token", token)
    .single();

  if (!leagueSeason) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-2xl font-bold">Not Found</h1>
        <p className="text-muted-foreground">
          Invalid or expired share link.
        </p>
      </div>
    );
  }

  const leagueName =
    (leagueSeason.league as unknown as { name: string })?.name ?? "League";
  const year =
    (leagueSeason.tournament as unknown as { year: number })?.year ?? null;

  return (
    <SeasonOverview
      seasonId={leagueSeason.id}
      tournamentId={leagueSeason.tournament_id}
      leagueName={leagueName}
      year={year}
    />
  );
}

export default function SharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="min-h-screen p-5">
      <Suspense>
        <ShareContent params={params} />
      </Suspense>
    </main>
  );
}
