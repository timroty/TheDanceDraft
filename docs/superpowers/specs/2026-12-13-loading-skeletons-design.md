# Home and league overview loading skeletons

Show visitors what is loading and give them a preview of each page's layout while data arrives. This covers `/home` and the shared `/leagues/[leagueId]` overview, including `/leagues/b00a8966-0413-405e-86a4-b640acb59f78`. Settings and individual season pages are outside this scope.

## Approaches

- A page-wide fallback would be simple, but would keep ready sections hidden while slower requests finish.
- The approved approach uses Shadcn skeletons at the existing section boundaries and adds a separate boundary for league season data. The shared membership fallback shows the corresponding page skeleton on direct visits.

## Loading behavior

- Home shows card placeholders under “Your teams in action” and rows under “Your season.” The sections fill independently after the initial membership and season lookup.
- League overview shows a placeholder for the league name and a featured season card with room for Place, Wins, and Points. Past seasons use row placeholders. The real header and available tabs appear while the season data continues loading.
- Placeholders follow the existing responsive layout. Loading status is announced through assistive technology, and placeholder controls are decorative.
- The existing empty, error, and retry states appear when their requests settle. Background refreshes keep already-visible data on screen.
