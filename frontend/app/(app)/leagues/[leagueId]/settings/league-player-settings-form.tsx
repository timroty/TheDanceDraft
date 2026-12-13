"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

type LeaguePlayer = {
  id: string;
  name: string;
  profile_pic: string | null;
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export function LeaguePlayerSettingsForm({
  leaguePlayer,
}: {
  leaguePlayer: LeaguePlayer;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [name, setName] = useState(leaguePlayer.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setFileError("File must be a JPEG, PNG, WebP, or GIF image.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setFileError("File must be smaller than 50 MB.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFile(file);
  }

  function validate(): boolean {
    let valid = true;
    if (!name.trim()) {
      setNameError("Display name is required.");
      valid = false;
    } else if (name.trim().length > 100) {
      setNameError("Display name must be 100 characters or fewer.");
      valid = false;
    } else {
      setNameError(null);
    }
    return valid;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    try {
      let profilePicUrl: string | undefined;

      if (selectedFile) {
        const storagePath = `league-players/${leaguePlayer.id}/profile`;

        const { error: uploadError } = await supabase.storage
          .from("TheDanceDraft")
          .upload(storagePath, selectedFile, { upsert: true });

        if (uploadError) {
          toast.error("Failed to upload profile picture.");
          return;
        }

        const { data: urlData } = supabase.storage
          .from("TheDanceDraft")
          .getPublicUrl(storagePath);

        profilePicUrl = urlData.publicUrl;
      }

      const updatePayload: { name: string; profile_pic?: string } = {
        name: name.trim(),
      };
      if (profilePicUrl !== undefined) {
        updatePayload.profile_pic = profilePicUrl;
      }

      const { error: updateError } = await supabase
        .from("league_player")
        .update(updatePayload)
        .eq("id", leaguePlayer.id);

      if (updateError) {
        toast.error("Failed to save settings.");
        return;
      }

      toast.success("Settings saved.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const initials = leaguePlayer.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toLocaleUpperCase();

  return (
    <form
      onSubmit={handleSave}
      aria-labelledby="player-settings-heading"
      className="flex max-w-sm flex-col gap-6"
    >
      <h2 id="player-settings-heading" className="text-lg font-semibold">
        Player settings
      </h2>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-pic">Profile picture</Label>
        {leaguePlayer.profile_pic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={leaguePlayer.profile_pic}
            alt="Current profile picture"
            className="size-20 rounded-full object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={`Profile initials for ${leaguePlayer.name}`}
            className="flex size-20 items-center justify-center rounded-full bg-muted text-xl font-semibold text-muted-foreground"
          >
            {initials}
          </div>
        )}
        <Input
          id="profile-pic"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          ref={fileInputRef}
          disabled={saving}
          aria-invalid={Boolean(fileError)}
          aria-describedby={fileError ? "profile-pic-error" : undefined}
        />
        {fileError && (
          <p id="profile-pic-error" role="alert" className="text-sm text-destructive">{fileError}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="display-name">Display name</Label>
        <Input
          id="display-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          disabled={saving}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "display-name-error" : undefined}
        />
        {nameError && (
          <p id="display-name-error" role="alert" className="text-sm text-destructive">{nameError}</p>
        )}
      </div>

      <Button type="submit" disabled={saving} className="w-fit">
        {saving ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
