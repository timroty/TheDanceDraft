import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cache } from "react";

export type Membership = {
  leagueId: string;
  name: string;
  playerId: string;
};

export class MembershipLoadError extends Error {}

type League = { id: string; name: string };

export const getMemberships = cache(async (): Promise<Membership[]> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data, error } = await supabase
    .from("league_player")
    .select("id, league (id, name)")
    .eq("user_id", user.id)
    .overrideTypes<
      { id: string; league: League | League[] | null }[],
      { merge: false }
    >();

  if (error) {
    throw new MembershipLoadError("Could not load league memberships", {
      cause: error,
    });
  }

  return data
    .flatMap(({ id, league }) => {
      const joinedLeague = Array.isArray(league) ? league[0] : league;
      return joinedLeague
        ? [{ leagueId: joinedLeague.id, name: joinedLeague.name, playerId: id }]
        : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.playerId.localeCompare(b.playerId));
});
