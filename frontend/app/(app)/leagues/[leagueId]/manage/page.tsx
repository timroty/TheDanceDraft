import { LeagueNameForm } from "./league-name-form";
import { LeagueRoster } from "./league-roster";
import { LeagueHeader } from "@/components/league-header";
import {
  getLeagueAccess,
  getMemberships,
  MembershipLoadError,
} from "@/lib/player-leagues";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function ManageLeagueContent({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  const { leagueId } = await params;
  const league = await getLeagueAccess(leagueId).catch((error: unknown) => {
    if (!(error instanceof MembershipLoadError)) throw error;
    return undefined;
  });

  if (league === undefined) {
    return <p role="status">League management is unavailable.</p>;
  }

  if (!league?.isCommissioner) {
    redirect(`/leagues/${leagueId}`);
  }

  const hasPlayerProfile = await getMemberships()
    .then((memberships) => memberships.some((member) => member.leagueId === leagueId))
    .catch((error: unknown) => {
      if (!(error instanceof MembershipLoadError)) throw error;
      return false;
    });

  return (
    <div className="flex flex-col gap-6">
      <LeagueHeader
        league={league}
        active="manage"
        hasPlayerProfile={hasPlayerProfile}
        isCommissioner={league.isCommissioner}
      />
      <LeagueNameForm leagueId={leagueId} initialName={league.name} />
      <Suspense fallback={<p role="status">Loading player list…</p>}>
        <LeagueRoster leagueId={leagueId} />
      </Suspense>
    </div>
  );
}

export default function ManageLeaguePage({
  params,
}: {
  params: Promise<{ leagueId: string }>;
}) {
  return (
    <Suspense>
      <ManageLeagueContent params={params} />
    </Suspense>
  );
}
