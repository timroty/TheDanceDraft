# Public Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present The Dance Draft, demonstrate the game in three cards, and give visitors a clear path to sign up.

**Architecture:** Keep the homepage a Next.js server component. Scope the existing dark theme to the homepage container and render the character artwork as decorative text with page-scoped CSS.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind, CSS Modules, next-themes.

**Spec:** [Public homepage design](../specs/2026-12-14-public-homepage-design.md)

## Global Constraints

- Use the app’s existing dark colors for the page, text, cards, borders, and buttons.
- Use burnt orange with a brighter shimmer.
- Use the existing sign-up and sign-in routes and static example data.

## Review Focus

- The homepage is public and both auth links go to their existing routes.
- The basketball may crop on a phone while the title and cards fit without horizontal scrolling.
- The homepage is dark with either visitor theme preference. The auth routes follow that preference.
- Reduced motion keeps the basketball still.
- Nebraska beats Texas in the example and the standings reflect the same win.

---

### Task 1 · Build and verify the public homepage

**Files**

- Modify `frontend/app/page.tsx` for the hero, gameplay cards, and auth links.
- Create `frontend/app/homepage.module.css` for the character art, shimmer, and hero layout.

**Interfaces**

- `Home(): React.JSX.Element` remains the public App Router entry point.
- `drawBasketball(): string` returns fixed-width rows of decorative characters with empty seams.
- The homepage container supplies the `.dark` theme class. The root provider continues to control the document theme. The existing `Button` renders auth links with `asChild`.

- [ ] **Establish the browser check.** Start the frontend with `npm run dev`. With Playwright, check that the heading is “The Dance Draft”, the three card headings are “Draft your teams”, “Score on every win”, and “Climb the standings”, and the two auth links target `/auth/sign-up` and `/auth/login`. On the current page the new heading and cards are absent.
- [ ] **Build the page.** Implement the static hero and cards in `Home`. Show Nebraska at 74 and Texas at 68, then show the user first at 18 points with a six-point gain and Alex second at 16. Label the cards as an example. Scope the CSS to the homepage and keep the artwork hidden from assistive technology.
- [ ] **Verify layouts, theme, and motion.** In Chromium, confirm the checks above pass. At 375 px confirm that the cards stack, the basketball extends beyond the right edge of the hero, and the document fits the viewport. At 1280 px confirm the cards sit in a row. Start fresh browser contexts with light and dark preferences. In both, verify the homepage uses the dark surface and the auth routes follow the document theme. With reduced motion enabled, confirm the artwork has no running animation.
- [ ] **Run code checks.** In `frontend`, run `npm run lint` and `npm run build`. Record any existing failures separately from homepage failures.
- [ ] **Commit the homepage files by path.** Use `git add -- frontend/app/page.tsx frontend/app/homepage.module.css` and `git commit -m "Redesign public homepage" -- frontend/app/page.tsx frontend/app/homepage.module.css`.
