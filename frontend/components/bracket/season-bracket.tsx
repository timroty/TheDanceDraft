import { SeasonBracketDesktop } from "./season-bracket-desktop";
import { SeasonBracketMobile } from "./season-bracket-mobile";
import { SeasonScoreRefresh } from "./season-score-refresh";
import { shouldRefreshSeason } from "./season-results";
import type { BracketData } from "./types";

export function SeasonBracket({ bracket, year }: {
  bracket: BracketData | null;
  year: number | null;
}) {
  if (!bracket || Object.keys(bracket).length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {bracket ? "Bracket not yet available." : "Bracket results are temporarily unavailable."}
      </p>
    );
  }

  return (
    <>
      <SeasonScoreRefresh eligible={shouldRefreshSeason(bracket, year, new Date().getFullYear())} />
      <div className="hidden md:block">
        <SeasonBracketDesktop bracket={bracket} />
      </div>
      <div className="md:hidden">
        <SeasonBracketMobile bracket={bracket} />
      </div>
    </>
  );
}
