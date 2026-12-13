import { LeaguePlayerSettingsForm } from "./league-player-settings-form";
import { LeagueHeader } from "@/components/league-header";
import { getMemberships, MembershipLoadError } from "@/lib/player-leagues";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function LeaguePlayerSettingsContent({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const league = await getMemberships()
    .then((memberships) => memberships.find((member) => member.leagueId === leagueId))
    .catch((error: unknown) => {
      if (!(error instanceof MembershipLoadError)) throw error;
      return null;
    });

  if (league === null) {
    return <p role="status">Player settings are unavailable.</p>;
  }

  if (!league) {
    redirect(`/leagues/${leagueId}`);
  }

  const supabase = await createClient();
  const { data: leaguePlayer, error } = await supabase
    .from("league_player")
    .select("id, name, profile_pic")
    .eq("id", league.playerId)
    .maybeSingle();

  if (error) {
    return <p role="status">Player settings are unavailable.</p>;
  }

  if (!leaguePlayer) {
    redirect(`/leagues/${leagueId}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <LeagueHeader
        league={league}
        active="settings"
        hasPlayerProfile
        isCommissioner={league.isCommissioner}
      />
      <LeaguePlayerSettingsForm key={league.playerId} leaguePlayer={leaguePlayer} />
    </div>
  );
}

export default function LeaguePlayerSettingsPage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  return (
    <Suspense>
      <LeaguePlayerSettingsContent params={params} />
    </Suspense>
  );
}
