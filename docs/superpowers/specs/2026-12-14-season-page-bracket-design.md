# League season page and bracket

December 14, 2026

## Intent

Make it easy to read a league season at a glance and follow a matchup through the tournament. On phones, the main task is checking which teams are playing and seeing their scores by round. On desktop, show the entire tournament as a connected bracket. In Teams, make it clear who can still advance and score league points.

Use the existing season route at `/leagues/[leagueId]/seasons/[seasonId]`, including its league back link, season settings and section shortcuts. Keep Standings and Teams side by side when they fit and stack them on phones. Give the bracket the full available width. Use the app's typography and light and dark themes. The scope is the authenticated season page and its bracket and Teams controls. Home, league overview, season administration and public share pages are outside this redesign.

## Approaches

**Desktop.** The selected full bracket keeps all four regions on one canvas and connects them through the championship. A compact layout reduces the amount of panning, and region and finals shortcuts handle what falls outside the viewport. The region-at-a-time mockup fit one region across a laptop with wider cards and a separate finals view. It required switching views to follow an Elite Eight winner into the Final Four. The full bracket preserves that path in one view.

**Mobile.** The selected approach keeps full matchup cards and one round at a time, adds direct round selection and gives the visible round its own height. A denser scoreboard could show more games per screen by moving draft details into an expanded view. The selected cards keep ownership and league points visible while making the team names and scores the first things people read.

## Desktop bracket

- Use the mirrored tournament layout. Each half has two stacked regions, with the early rounds on the outside. Put the two semifinals to either side of the championship in the middle. Use the tournament's slot-to-slot advancement relationships, including both semifinals and the championship. Read region names from the tournament games.
- Use one coordinate system for card positions and connector endpoints. Connect card edge centers with continuous right-angle lines, and center receiving cards between their feeding games within each region. Carry the connections from each Elite Eight matchup to the correct semifinal, then from both semifinals to the title game. Reserve consistent space for matchup status and TBD slots so changes in text or score do not shift the lines.
- Make the canvas more compact with shorter team rows, closer first-round spacing and narrower gutters. Keep team names, scores, owners and league points readable at normal zoom. Keep round labels in view while scrolling vertically. Where the full bracket is wider than the section, contain horizontal scrolling within the bracket and give the scroll area a visible keyboard focus state.
- Put the four region shortcuts and **Final Four & championship** above the canvas. A region shortcut brings that region's opening matchups into view. The finals shortcut brings both semifinal cards and the title game into view together at desktop widths. Keep the jump controls available while using the canvas. Open at the first region's opening games. Use the round view when the viewport is too narrow for a readable desktop bracket.

## Mobile rounds and matchup cards

- Put the active round's full name in a round picker with all six rounds. Keep horizontal swipe as a second way to change rounds. Taps and swipes update the same selection. Keep the picker available at the top of the round while its games are in view.
- Size the bracket section from the selected round. Use normal page scrolling for the games. When switching rounds from farther down the list, bring the new round's first games into view. Keep games in bracket order and show region headings through the Elite Eight.
- Open at the championship if it has a confirmed result. Otherwise start at the earliest round with a live game, or the earliest round with a scheduled matchup whose teams are known. Start at the Round of 64 when neither exists. After the visitor chooses a round, keep it selected as scores update.
- Lead each row with the school and seed, align the score on the right, and keep the draft owner and league points below. Use the same information order on desktop. Keep the final winner apparent through weight and styling. Display TBD for undecided teams. Preserve the current league scoring display, with configured points per win for assigned teams before a result and awarded points alongside the winner after a final.

## Game status

Show a labeled **Live** marker and the available game clock or game detail for an in-progress matchup. A small pulsing dot brings attention to the marker. Use a static dot when reduced motion is enabled. Keep **Final** and scheduled information quieter. Use the existing game status and detail fields. Preserve a real score of zero and use a placeholder for a missing score.

Refresh on Home's two-minute cadence while the tab is visible and the tournament has a live game. Also refresh during an unfinished tournament in the current calendar year if a scheduled matchup has both teams assigned, so the page picks up tipoff between batches of live games. Apply the same conditions when the tab regains visibility. Updates preserve the visitor's round, bracket position and team filters.

## Teams

Add a text status by each team name and a status filter with **All teams**, **Still in play** and **Eliminated**. All teams is the default and includes the champion. Combine the status filter with the existing multi-player filter. Keep the controls and column labels available while scrolling the teams and present a clear empty result when the filters match none. Keep wins, points and draft owner visible.

Use the tournament game rows the bracket already needs and match on tournament team ID. A confirmed result requires a final game with two known teams and different recorded scores. Classify each team in this order.

1. **Champion** for the confirmed winner of the championship.
2. **Eliminated** after any confirmed tournament loss.
3. **Still in play** while the championship is undecided if the team's latest matchup is scheduled, live or a confirmed win. A confirmed win counts while the team is waiting to appear in its next slot.
4. **Status unavailable** when eligibility cannot be established, including an incomplete or tied latest final, unavailable game data or a completed championship with no known result for the team. These rows appear under All teams.

Derive the statuses on the server for this page using the signed-in data access. A database view can be reconsidered if another surface needs the same result. Keep tournament eligibility independent of the team assignment so undrafted teams receive the same status treatment.

## Implementation choices and checks

The review established the desktop and mobile approaches. The proposed defaults for approval are the mobile opening round, the refresh cadence, the three status filters and deriving status from game rows. The implementer can choose the exact responsive breakpoint, layout units, accessible picker primitive and composition of the season's existing data queries.

- At desktop and tablet widths, follow the connectors across all six rounds and test the regional and finals shortcuts with the keyboard and scroll controls. Check connector alignment with final, live, scheduled and TBD cards, including long names.
- At 320 px and 390 px, switch rounds by picker and touch, including while deep in the Round of 64. Verify the championship panel ends after the matchup. Exercise scheduled-to-live and live-to-final refreshes and check that they preserve the selected round. Check live, final and scheduled styles in light and dark themes with reduced motion.
- Check that team filters combine with the player selection and keep earned points visible. Exercise a scheduled team, a live game, a winner awaiting advancement, a confirmed loss, a champion, a missing or tied final and an unavailable game feed. Verify a completed season and the existing share route using their regular entry points.
- Run frontend lint and the production build.
