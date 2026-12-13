import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cache } from "react";

export type Membership = {
  leagueId: string;
  name: string;
  playerId: string;
  isCommissioner: boolean;
};

export class MembershipLoadError extends Error {}

type League = { id: string; name: string; commissioner_id: string };

export const getMemberships = cache(async (): Promise<Membership[]> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data, error } = await supabase
    .from("league_player")
    .select("id, league (id, name, commissioner_id)")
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
      if (!joinedLeague) return [];

      return [{
        leagueId: joinedLeague.id,
        name: joinedLeague.name,
        playerId: id,
        isCommissioner: joinedLeague.commissioner_id === user.id,
      }];
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.playerId.localeCompare(b.playerId));
});

export async function getLeagueAccess(
  leagueId: string,
): Promise<{ leagueId: string; name: string; isCommissioner: boolean } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data, error } = await supabase
    .from("league")
    .select("id, name, commissioner_id")
    .eq("id", leagueId)
    .maybeSingle();

  if (error) {
    throw new MembershipLoadError("Could not load league access", {
      cause: error,
    });
  }

  if (!data) return null;

  return {
    leagueId: data.id,
    name: data.name,
    isCommissioner: data.commissioner_id === user.id,
  };
}
