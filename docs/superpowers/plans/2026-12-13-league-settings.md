# League Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the league commissioner a Manage league tab to rename the league and view its full roster.

**Architecture:** Use the existing league navigation and resolve commissioner access on the server. Render the roster on the server and save the league name through a server action using the signed-in user’s Supabase session.

**Tech Stack:** Next.js App Router, React, TypeScript, Supabase Auth and Postgres.

**Spec:** [League settings design](../specs/2026-12-13-league-settings-design.md)

## Global Constraints

- Work in `.worktrees/2026-12-LeagueSettings` on branch `2026-12-LeagueSettings`.
- Use `/leagues/[leagueId]/manage` for Manage league. Keep `/leagues/[leagueId]/settings` for members’ personal settings.
- Commissioners can use Manage league without a player profile. Verify the commissioner on the server before reading the roster or saving a name.
- The roster is read-only and uses `league_player.active` across seasons. Include records without a linked account.
- Season creation, draft scheduling, status changes, the league avatar, and invites are out of scope. Use the existing database schema and commissioner UPDATE policy.
- Run the browser checks against a local or dedicated test Supabase project. The frontend currently has lint and build scripts and no automated test runner. Use the browser checks below to capture behavior without adding a test framework.

## Review Focus

- A failed membership lookup must leave a verified commissioner able to open Manage league (Task 1).
- A missing league must follow the overview fallback, and a failed lookup must disclose no management data (Task 1).
- Rosters larger than a single query page must show the full count and include the final rows (Task 2).
- A failed roster query must leave the rename form usable (Task 2).
- An update returning zero rows must preserve the attempted name and show an error (Task 3).

---

## File Map

| File | Responsibility |
| --- | --- |
| `frontend/lib/player-leagues.ts` | Return the commissioner flag with member records and provide access lookup by league ID. |
| `frontend/components/league-header.tsx` | Render league navigation from the viewer’s player-profile and commissioner flags. |
| `frontend/app/(app)/leagues/[leagueId]/page.tsx` | Offer Manage league on Overview, including to a commissioner without a player record. |
| `frontend/app/(app)/leagues/[leagueId]/settings/page.tsx` | Pass role information to the shared header. |
| `frontend/app/(app)/leagues/[leagueId]/manage/page.tsx` | Authorize route access and render the page, form, and roster. |
| `frontend/app/(app)/leagues/[leagueId]/manage/league-roster.tsx` | Load and render all league players. |
| `frontend/app/(app)/leagues/[leagueId]/manage/actions.ts` | Validate and perform the commissioner’s rename, then revalidate affected pages. |
| `frontend/app/(app)/leagues/[leagueId]/manage/league-name-form.tsx` | Render the controlled name field and submission feedback. |

### Task 1 — Commissioner access and league navigation

**Files:** `player-leagues.ts`, `league-header.tsx`, league Overview and Settings pages, and new `manage/page.tsx`, as listed above.

**Interfaces**

- Add `isCommissioner: boolean` to `Membership`. Keep `playerId: string` for consumers that use it to load personal settings and season summaries.
- Export `getLeagueAccess(leagueId: string): Promise<{ leagueId: string; name: string; isCommissioner: boolean } | null>` from `player-leagues.ts`. Return `null` for a missing row and throw `MembershipLoadError` for a failed query. Use the existing login redirect for an absent user.
- Set the header props to `{ league: { leagueId: string; name: string }; active: "overview" | "settings" | "manage"; hasPlayerProfile: boolean; isCommissioner: boolean }`.

- [ ] **Record baseline access.** In separate sessions, open Overview and the direct Manage league URL as a commissioner with a player profile, a commissioner without one, and a regular member. The Manage league route and link are absent initially. Establish that a regular member can already open their personal Settings.
- [ ] **Resolve both roles on the server.** Include `commissioner_id` in the league join used by `getMemberships()` and compare it with the signed-in user ID. Implement `getLeagueAccess(leagueId)` using a league query scoped to that ID and return only the fields in the interface.
- [ ] **Wire up the header.** Show Overview whenever the component is rendered, Settings when `hasPlayerProfile` is true, and Manage league when `isCommissioner` is true. Mark the current page with `aria-current="page"` and allow the links to wrap on narrow screens. On Overview, use the membership result when available. When the membership is missing or the lookup fails, use `getLeagueAccess` so a commissioner can still navigate. Keep the existing heading-only view for other nonmembers and preserve the page’s personal summary behavior for members. Pass both flags from the existing Settings page.
- [ ] **Add the protected page.** Create the Manage league route with the existing async-content/Suspense pattern. Resolve `getLeagueAccess` first. Redirect a missing league or a viewer without access to Overview. Render an unavailable state on a query error. For an authorized viewer, use `getMemberships()` only to decide whether to include the personal Settings link. If that lookup fails, still render Manage league.
- [ ] **Verify role combinations.** Repeat the baseline cases. Both commissioners see and can open Manage league. Only those with player profiles see Settings. A regular member sees Settings and a direct Manage league URL redirects to Overview. An authenticated nonmember gets the same redirect. A signed-out viewer follows the app login flow. Use a nonexistent league ID to verify the Overview fallback. Temporarily simulate a membership lookup failure for a verified commissioner and a league lookup failure for the Manage route to verify their respective fallback states. Remove the simulated failures before committing.
- [ ] **Commit.** Stage the task’s five files and commit as `Add commissioner league management navigation`.

### Task 2 — Read-only roster

**Files:** New `manage/league-roster.tsx` and existing `manage/page.tsx`.

**Interfaces**

- `LeagueRoster({ leagueId }: { leagueId: string })` is an async server component rendered only after Task 1 authorizes the viewer.

- [ ] **Prepare roster cases.** Use a test league with active and inactive players, including a player with a null `user_id`, and put an identifiable player in a different league. Also use leagues with no active players and no players at all. On the authorized route, the roster is initially absent.
- [ ] **Load the complete roster.** Query `league_player` for `id, name, active` scoped to `league_id`. Fetch batches of 500 ordered by unique `id`, using inclusive ranges and ending after a short batch. Surface a query error in the roster section even if earlier batches succeeded. Sort collected rows by display name with `localeCompare` and use ID as a tiebreaker.
- [ ] **Render the roster.** Add `LeagueRoster` to Manage league in its own Suspense boundary. Show Active players with an empty state when appropriate. Use a native `details` disclosure labeled `Inactive players (N)` if there are inactive players. Start with it collapsed. Display `Player list is unavailable.` if the query fails, independently of the rest of the page.
- [ ] **Verify roster cases.** Confirm both groups are alphabetical, the unlinked record appears, and the other league’s player never appears. Expand and collapse the inactive group by keyboard and pointer. Confirm the active empty state and omission of the disclosure when there are no inactive players. Temporarily reduce the batch size to two in a test fixture containing at least five players and confirm later pages and the total inactive count appear. Restore 500. Simulate a roster query error and check that the rest of the page still renders. Repeat that check with a successful rename in Task 3.
- [ ] **Commit.** Stage the two task files and commit as `Show the full league roster to commissioners`.

### Task 3 — League name form and save

**Files:** New `manage/actions.ts`, new `manage/league-name-form.tsx`, and existing `manage/page.tsx`.

**Interfaces**

- In the server action module, export `type RenameLeagueState = { status: "idle" | "success" | "error"; message: string }`.
- Export `renameLeague(leagueId: string, previousState: RenameLeagueState, formData: FormData): Promise<RenameLeagueState>`.
- `LeagueNameForm({ leagueId, initialName }: { leagueId: string; initialName: string })` is a client component that binds `leagueId` and calls the action with `useActionState`.

- [ ] **Record the rename baseline.** Open Manage league as commissioner and confirm there is no control to change its name. Record the original name to restore after verification.
- [ ] **Implement the mutation.** Call `getLeagueAccess` from the action so the role is checked at save time. Read the `name` form field, require a string, trim it, and return `League name is required.` for an empty result. Use the session-bound Supabase server client to update only `league.name`, filter by league ID, and request the updated row ID with `.select("id").maybeSingle()`. Treat a query error or missing returned row as failure. Return `Could not save the league name.` on an unsuccessful write. On success, revalidate Manage league, Overview, player Settings, and `/home`, then return `League name saved.`.
- [ ] **Connect the form.** Use the current league name as the initial value, label the field League name, and label its button Save league name. Keep the draft controlled so an action error preserves typed input. Disable the field and button while saving and announce the result accessibly. After success, show the saved name in the field and heading. Render the form above the independently loaded roster.
- [ ] **Verify writes and feedback.** Save a name with surrounding spaces and confirm the trimmed value in the form, heading, Overview, personal Settings header, and Home for a member. Submit whitespace and confirm validation without a write. With a commissioner’s form open, revoke that test account’s commissioner role in the test database before submitting and confirm the name cannot change. Simulate a zero-row update and verify failure feedback and preserved input. With a simulated roster read error, save successfully and verify the heading updates. Restore changed test data and remove simulations.
- [ ] **Run frontend checks.** From `frontend`, run `npm ci` if dependencies are missing. Then run `npm run lint`, `npx tsc --noEmit`, and `npm run build` with the test Supabase environment configured. Verify the commands exit successfully or record any baseline failures separately. Recheck that a regular member can still save their own player settings.
- [ ] **Commit.** Stage the three task files and commit as `Let commissioners rename their leagues`.
