"use server";

import { getLeagueAccess, MembershipLoadError } from "@/lib/player-leagues";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type RenameLeagueState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function renameLeague(
  leagueId: string,
  _previousState: RenameLeagueState,
  formData: FormData,
): Promise<RenameLeagueState> {
  const saveError = {
    status: "error",
    message: "Could not save the league name.",
  } as const;
  const league = await getLeagueAccess(leagueId).catch((error: unknown) => {
    if (!(error instanceof MembershipLoadError)) throw error;
    return null;
  });

  if (!league?.isCommissioner) return saveError;

  const input = formData.get("name");
  const name = typeof input === "string" ? input.trim() : "";
  if (!name) {
    return { status: "error", message: "League name is required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("league")
    .update({ name })
    .eq("id", leagueId)
    .select("id")
    .maybeSingle();

  if (error || !data) return saveError;

  revalidatePath(`/leagues/${leagueId}/manage`);
  revalidatePath(`/leagues/${leagueId}`);
  revalidatePath(`/leagues/${leagueId}/settings`);
  revalidatePath("/home");
  return { status: "success", message: "League name saved." };
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setLeaguePlayerActive(
  leagueId: string,
  playerId: string,
  active: boolean,
): Promise<boolean> {
  if (
    typeof leagueId !== "string" ||
    !uuidPattern.test(leagueId) ||
    typeof playerId !== "string" ||
    !uuidPattern.test(playerId) ||
    typeof active !== "boolean"
  ) {
    return false;
  }

  const league = await getLeagueAccess(leagueId).catch((error: unknown) => {
    if (!(error instanceof MembershipLoadError)) throw error;
    return null;
  });

  if (!league?.isCommissioner) return false;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("league_player")
    .update({ active })
    .eq("id", playerId)
    .eq("league_id", leagueId)
    .select("id, active")
    .maybeSingle();

  if (error || !data || data.active !== active) return false;

  revalidatePath(`/leagues/${leagueId}/manage`);
  revalidatePath("/leagues/[leagueId]/seasons/[seasonId]/settings", "page");
  return true;
}
