import { SeasonBracketDesktop } from "./season-bracket-desktop";
import { BracketMobile } from "./bracket-mobile";
import type { BracketData } from "./types";

export function SeasonBracket({ bracket }: {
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
      <div className="hidden md:block">
        <SeasonBracketDesktop bracket={bracket} />
      </div>
      <div className="md:hidden">
        <BracketMobile bracket={bracket} />
      </div>
    </>
  );
}
