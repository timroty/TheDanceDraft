# The Dance Draft frontend layout

December 12, 2026 · Design for approval · Branch `2026-12-UIRevision`

## Intent

Players checking in during March Madness should see which of their teams are playing, compare results across leagues and get to the bracket in one tap from Home. A league also needs a permanent place for its history and the player's identity. Give those tasks separate pages so the bracket has room to breathe on a phone or a large screen.

Keep the existing Tailwind theme, Geist typography, neutral light and dark palettes, icon style and familiar controls. Use spacing, alignment and information hierarchy to make the pages feel connected. Borrow league switching from Sleeper. Avoid oversized headlines, a new sports color palette, decorative dashboard tiles and a miniature bracket. The mockups used illustrative scores and simplified controls.

## Approaches

**A. League overview first, with a direct season shortcut (selected).** The sidebar opens the league. Its Overview and Settings tabs cover history and player identity. A separate season route has the whole width for results. Going through Overview costs a tap, so each row in Home's Your season goes straight to the season.

**B. Current season first.** Every league link opens the current scoreboard with history in another tab. It is fast for checking one league but makes league settings and history less distinct. Keeping the sidebar and tab layout around a wide bracket also reduces usable space. The selected approach preserves the shortcut while separating those concerns.

## Routes and navigation

Retain Next.js App Router pages, URLs, deep links, browser history and authenticated access. Use real links for page transitions. The tabs below are links with an active state. The examples use `/leagues/:leagueId` as the league base.

| Entry point | Destination |
| --- | --- |
| Signed-in TheDanceDraft wordmark or Home | `/home` |
| Sidebar league name or Overview tab | League base |
| League Settings tab | League base + `/settings` |
| Your season row or View standings & bracket | League base + `/seasons/:seasonId` for the featured year |
| Past season row | The corresponding year's season URL |
| Season settings | That season URL + `/settings` |
| Season back link / season settings back link | League overview / originating season, respectively |

On desktop, Home, league Overview and player Settings share a persistent left sidebar. List the user's leagues vertically, mark the selected destination and keep the theme control (light, dark, system) and logout reachable at the bottom. Allow long lists to scroll. Remove the redundant signed-in hamburger on these wide layouts. Remove the signed-in footer entirely, including the Chicago message. Leave public, shared and authentication pages unchanged.

On narrow screens use a menu button and left drawer. Keep the wordmark inside the drawer only. Use the same drawer on full-width season and season settings pages at all sizes. Opening it dims the page, locks background scroll and moves focus inside. Keep focus there until dismissal. Close via the backdrop, Escape, close button or a navigation choice. Restore scrolling and return focus to the opener on dismissal. A backdrop tap must not activate a link beneath it. Give controls accessible names, visible focus and comfortable touch targets.

## Home

1. **Your teams in action** shows in-progress games first, then scheduled games involving a team the viewer drafted. Show both teams, seeds, a clear indication of which side the viewer owns, and the relevant league names per side. Show scores and game detail for live games. For upcoming games show available schedule detail or the round if timing is unknown. Use TBD for an undecided opponent. Never infer a tipoff time.
2. **Your season** is a vertical table with league, place, wins and points. Make each row one accessible link. Align numbers, allow names to wrap and keep all four fields visible on phones. Show the year where leagues have different seasons. Keep the table easy to reach even on a busy game day.

## League and player settings

Keep the league name above **Overview** and **Settings**. Overview features the year, the viewer's place, wins and points and a prominent **View standings & bracket** link. Below it, list past years newest first with the same personal stats and a link for each year. Keep the full standings on the season page.

Settings shows the league name, current profile photo or initials, photo controls, display name and save action together in a readable, single-column form. Retain existing validation, upload behavior, feedback, permissions and post-save navigation. A change applies only to this league. Show saved identity consistently when returning to the standings. Keep player settings distinct from season administration.

## Full season

Use the existing season page with a league back link, clear league and year heading, Season settings link and in-page shortcuts to Standings, Teams and Bracket. Show standings and the existing filterable team list side by side where they fit and stack them on phones. Preserve team details, scoring and player filters.

Give the existing bracket its own full-width section below them. Keep its game cards, scoring details, ownership, live styling and round structure. On desktop, horizontal overflow belongs inside the bracket. On phones retain the existing six swipeable rounds and position indicator. Do not shrink the bracket to fit a card or let it widen the whole page. Keep the Teams and Scoring controls and existing commissioner edit permissions on the separate season settings page.

## Proposed defaults for implementation

These are design recommendations for cases the mockup did not settle.

- Feature the latest configured tournament year in each league, including a newly configured upcoming season. Always label it with its actual year. When no season exists, link the Home row to Overview and show “No seasons yet” there. Omit the history section when empty. Keep leagues with no personal standing visible, using dashes for missing values and preserving actual zeroes.
- Use the existing league ranking rule everywhere, including the full standings. Sort by points then wins, both descending. Equal points and wins share place, so a tie for second produces 1, 2, 2, 4. Identify the viewer by league player ID. This resolves the current difference between the overview and the scoreboard's sequential row numbers.
- Keep the game feed independent of the featured year. Include drafted games from the current calendar year and any later configured tournaments, plus any still-live games from an earlier year. Exclude stale scheduled games from past years. Setting up next year must never hide this year’s tournament while it is underway. Label the year when multiple tournaments appear.
- Show two games initially, side by side on wide screens and stacked on phones. Offer Show all and Show fewer when needed. Group by game ID across memberships and retain each team's league associations. Within each status group order by round then bracket slot. Exclude finals and unassigned games. Hide the section when no games qualify. With no memberships show a clear empty state instead of empty tables.
- Use the signed-in Supabase client and existing access policies. Batch membership, season, standings, assignment and game lookups across leagues. Match the user's league player and season together through `league_season_player`, then match tournament team IDs against both sides of the game. Use `league_season_standings` for results. Keep league and season IDs paired on direct visits. Do not load entire brackets on Home.
- Use existing game status and detail fields. Refresh the Home game summary while visible during tournament play, roughly every two minutes to match the default sync interval, and on returning to the tab. Refresh standings with it. Avoid polling when there are no eligible games. A failed games request should leave the standings usable with a retry affordance. Distinguish unavailable data from a genuine empty result.
- Reuse the existing frontend stack and responsive conventions. Leave exact breakpoints, component boundaries, query composition, caching, focus management library and spacing to the implementer. No changes to the schema, sync service, draft rules, scoring formulas or authentication flow are planned.

## Acceptance checks

- Check a 390px phone, a narrower 320px screen, tablet and wide desktop in light and dark themes. Verify drawer dismissal, keyboard navigation, theme persistence, logout, long names and absence of page-wide horizontal scrolling.
- Follow both Home paths, open an older season, reload its URL and use browser Back. Confirm that the overview never renders the heavy bracket and the dedicated page retains team filtering, round swiping and desktop scrolling.
- Check multiple leagues, both sides owned, a repeated team across leagues, missing opponent or time, live-to-final transitions, no games, no memberships, no seasons, tied scores, zero scores and missing standings. Confirm the same place on every surface.
- Verify player settings affect only the selected league and that season settings retain existing access controls. Test a mismatched league and season URL. Confirm public and shared pages still work.
- Run frontend lint and production build during implementation. Exercise the data rules with deterministic fixtures and check navigation and responsive behavior in a browser. Document any checks blocked by unavailable services or credentials.
