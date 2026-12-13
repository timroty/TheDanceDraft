import { PlayerStatusButton } from "./player-status-button";
import { createClient } from "@/lib/supabase/server";

const BATCH_SIZE = 500;

type RosterPlayer = {
  id: string;
  name: string;
  active: boolean;
};

function PlayerList({ leagueId, players }: { leagueId: string; players: RosterPlayer[] }) {
  return (
    <ul role="list" className="divide-y text-sm">
      {players.map((player) => (
        <li key={player.id} className="flex items-center justify-between gap-3 py-2">
          <span className="min-w-0 wrap-anywhere">{player.name}</span>
          <PlayerStatusButton leagueId={leagueId} player={player} />
        </li>
      ))}
    </ul>
  );
}

export async function LeagueRoster({ leagueId }: { leagueId: string }) {
  const supabase = await createClient();
  const players: RosterPlayer[] = [];

  for (let offset = 0; ; offset += BATCH_SIZE) {
    const { data, error } = await supabase
      .from("league_player")
      .select("id, name, active")
      .eq("league_id", leagueId)
      .order("id")
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      return <p role="status">Player list is unavailable.</p>;
    }

    players.push(...data);
    if (data.length < BATCH_SIZE) break;
  }

  players.sort(
    (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  );
  const activePlayers = players.filter((player) => player.active);
  const inactivePlayers = players.filter((player) => !player.active);

  return (
    <section
      aria-labelledby="active-players-heading"
      className="space-y-4 rounded-xl border bg-card p-6 text-card-foreground"
    >
      <div className="space-y-2">
        <h2 id="active-players-heading" className="font-semibold">
          Active players
        </h2>
        {activePlayers.length > 0 ? (
          <PlayerList leagueId={leagueId} players={activePlayers} />
        ) : (
          <p className="text-sm text-muted-foreground">No active players.</p>
        )}
      </div>
      {inactivePlayers.length > 0 && (
        <details className="border-t pt-4">
          <summary className="cursor-pointer font-semibold">
            Inactive players ({inactivePlayers.length})
          </summary>
          <div className="mt-2">
            <PlayerList leagueId={leagueId} players={inactivePlayers} />
          </div>
        </details>
      )}
    </section>
  );
}
