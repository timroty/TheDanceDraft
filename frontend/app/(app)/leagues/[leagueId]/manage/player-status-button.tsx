"use client";

import { Button } from "@/components/ui/button";
import { useTransition } from "react";
import { toast } from "sonner";
import { setLeaguePlayerActive } from "./actions";

export function PlayerStatusButton({
  leagueId,
  player,
}: {
  leagueId: string;
  player: { id: string; name: string; active: boolean };
}) {
  const [pending, startTransition] = useTransition();
  const label = player.active ? "Deactivate" : "Reactivate";

  function changeStatus() {
    startTransition(async () => {
      const saved = await setLeaguePlayerActive(leagueId, player.id, !player.active)
        .catch(() => false);

      if (saved) {
        toast.success(`${player.name} is now ${player.active ? "inactive" : "active"}.`);
      } else {
        toast.error(`Could not ${label.toLowerCase()} ${player.name}.`);
      }
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="min-h-11 shrink-0"
      aria-label={pending ? `Saving status for ${player.name}` : `${label} ${player.name}`}
      disabled={pending}
      onClick={changeStatus}
    >
      {pending ? "Saving…" : label}
    </Button>
  );
}
