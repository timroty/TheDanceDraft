"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState, useState } from "react";
import { renameLeague, type RenameLeagueState } from "./actions";

const initialState: RenameLeagueState = { status: "idle", message: "" };

export function LeagueNameForm({
  leagueId,
  initialName,
}: {
  leagueId: string;
  initialName: string;
}) {
  const [name, setName] = useState(initialName);
  const [editedSinceSave, setEditedSinceSave] = useState(false);
  const saveLeagueName = renameLeague.bind(null, leagueId);
  const [state, formAction, saving] = useActionState(
    async (previousState: RenameLeagueState, formData: FormData) => {
      const result = await saveLeagueName(previousState, formData);
      const submittedName = formData.get("name");
      if (result.status === "success" && typeof submittedName === "string") {
        setName(submittedName.trim());
      }
      setEditedSinceSave(false);
      return result;
    },
    initialState,
  );
  const feedback = saving || editedSinceSave ? initialState : state;

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="league-name">League name</Label>
        <Input
          id="league-name"
          name="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setEditedSinceSave(true);
          }}
          disabled={saving}
          aria-describedby={feedback.message ? "league-name-feedback" : undefined}
        />
      </div>
      <Button type="submit" disabled={saving} className="w-fit">
        {saving ? "Saving…" : "Save league name"}
      </Button>
      <p
        id="league-name-feedback"
        role="status"
        className={feedback.status === "error" ? "text-sm text-destructive" : "text-sm"}
      >
        {feedback.message}
      </p>
    </form>
  );
}
