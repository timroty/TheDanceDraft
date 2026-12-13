# Home and League Loading Skeletons Implementation Plan

> **For agentic workers** Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Steps use checkboxes for tracking.

**Goal** Give Home and league overview visible placeholders during initial data loading.
**Architecture** Compose Shadcn skeletons into shared season rows and page-specific fallbacks. Reuse the page fallbacks while the authenticated layout waits for memberships, then stream page sections independently.
**Tech stack** Next.js App Router, React Suspense, Tailwind CSS, Shadcn UI.
**Spec** [Loading skeletons design](../specs/2026-12-13-loading-skeletons-design.md)

## Global constraints

- Cover `/home` and `/leagues/[leagueId]`, including `/leagues/b00a8966-0413-405e-86a4-b640acb59f78`. Keep the current behavior on settings and individual season routes.
- Preserve existing data access, authorization, retry and refresh behavior.
- Match the responsive layouts. Make shapes decorative and respect reduced motion.

## Review focus

- A direct visit can suspend at the shared layout before page-level boundaries run. Task 2 checks the streamed layout with delayed memberships.
- A nested league path shares the first two URL segments. Task 2 checks settings and season routes explicitly.
- Home games and standings may complete in either order. Task 1 delays each request in turn.
- A league may have zero seasons or no past seasons. Task 1 checks that resolved data removes the corresponding placeholders.
- A background Home refresh may encounter pending data. Task 1 verifies existing content remains visible.

## Task 1 — Add the page and section fallbacks

**Files**

- Create `frontend/components/ui/skeleton.tsx` and `frontend/components/loading-skeletons.tsx`.
- Modify `frontend/components/season-rows.tsx`, `frontend/app/(app)/home/page.tsx`, and `frontend/app/(app)/leagues/[leagueId]/page.tsx`.

**Interfaces**

- Export `Skeleton(props: React.ComponentProps<"div">)` as the Shadcn primitive, using the app's existing `cn` and theme tokens. Wrap pulse in the motion-safe variant.
- Export `SeasonRowsSkeleton({ labelHeading, rowCount }: { labelHeading?: "League" | "Year"; rowCount?: number })` alongside `SeasonRows`. Reuse its column definition and default to three rows.
- Export `HomeGamesSkeleton()`, `HomeStandingsSkeleton()`, `HomePageSkeleton()`, `LeagueSeasonsSkeleton()`, and `LeaguePageSkeleton()` from `loading-skeletons.tsx`.

- [ ] Reproduce the baseline by holding Home's games request and the league overview's season request in a local development run. The games and league season content should lack skeletons before the change.
- [ ] Add the primitive and compose Home game cards and standings rows, plus the league title, featured card, and past-season rows. Use one screen-reader status per active fallback and hide decorative shapes from assistive technology. Keep placeholders out of the tab order.
- [ ] Replace Home's outer fallback, empty games fallback, and standings text fallback with the corresponding skeletons. Keep `HomeRefresh` and its transitions.
- [ ] Add the full-page league fallback to the existing boundary and a separate fallback around `LeagueSeasons` so `LeagueHeader` can display first.
- [ ] Delay games and standings independently. Verify the other section can render, and trigger Home's background refresh with existing games present to check that they stay visible.
- [ ] Delay league seasons with memberships already available. Verify the league title and tabs display above the skeleton. Check populated, no-season, no-past-season, and failure responses. On Home, also check no leagues and the existing error and retry states.
- [ ] Run `npm run lint` from `frontend` and commit the verified page changes.

## Task 2 — Cover the shared membership wait on direct visits

**Files**

- Create `frontend/components/app-loading.tsx`.
- Modify `frontend/app/(app)/layout.tsx`.

**Interfaces**

- Export `AppLoading()` from `app-loading.tsx`. It consumes `HomePageSkeleton()` and `LeaguePageSkeleton()` from Task 1.

- [ ] Delay the membership request and hard-reload both target pages to reproduce the text-only shared layout fallback.
- [ ] Use the app layout's selected child segments to match exactly `home` or `leagues/<leagueId>`. Render the matching page fallback within the app's responsive content width, with decorative placeholders where desktop/mobile navigation renders. Return the existing navigation status for other segments.
- [ ] Use `AppLoading` as the existing layout's Suspense fallback. Keep the membership lookup and error handling intact.
- [ ] Run `npm run build` from `frontend` and test the production build. Confirm both pages show skeletons before a delayed membership response and on slow in-app navigation, and that the league header precedes slow season content. Exercise league settings and a season page to verify they do not receive overview placeholders.
- [ ] Check the targeted loading states at narrow and wide viewport sizes, with light, dark, and reduced-motion settings. Run `npm run lint` and `git diff --check`, then commit the verified layout changes.
