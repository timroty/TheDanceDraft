import { createClient } from "@/lib/supabase/server";
import { rank, type Standing } from "@/lib/season-summary";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

type ScoreTableStanding = Standing & {
  player_name: string;
  profile_pic: string | null;
};

export async function ScoreTable({
  leagueSeasonId,
}: {
  leagueSeasonId: string;
}) {
  const supabase = await createClient();

  const { data: standings } = await supabase
    .from("league_season_standings")
    .select(
      "league_player_id, player_name, profile_pic, total_wins, total_score",
    )
    .eq("league_season_id", leagueSeasonId);

  const rows = rank((standings ?? []) as ScoreTableStanding[]);

  return (
    <Card className="min-w-0 border-none">
      <CardHeader className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold leading-none tracking-tight">Standings</h2>
      </CardHeader>
      <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No standings available.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted-foreground">
                <th className="w-px pr-3 pb-2">#</th>
                <th className="pb-2">Player</th>
                <th className="w-px pl-3 pb-2 text-right">Wins</th>
                <th className="w-px pl-3 pb-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.league_player_id} className="border-t border-border">
                  <td className="py-2 pr-3 font-medium text-muted-foreground">
                    {row.place}
                  </td>
                  <td className="py-2">
                    <div className="flex min-w-0 items-center gap-2 wrap-anywhere">
                      {row.profile_pic ? (
                        <img
                          src={row.profile_pic}
                          alt=""
                          className="size-6 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium">
                          {row.player_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="min-w-0 font-medium">{row.player_name}</span>
                    </div>
                  </td>
                  <td className="py-2 pl-3 text-right tabular-nums">
                    {row.total_wins}
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold tabular-nums">
                    {row.total_score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
