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
