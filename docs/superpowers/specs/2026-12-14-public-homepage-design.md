# The Dance Draft public homepage

Give first-time visitors a quick sense of the game and a clear path to sign up. The redesign covers the public page at `/` and uses the existing sign-up and sign-in routes.

## Approaches

- Following a single upset frames the game as one story, from roster through final score to the league standings.
- Three quick snapshots give the draft, scoring, and standings their own headings. Tim chose this approach after comparing the laptop and phone mockups. One Nebraska example connects the three cards.

## Page design

- Give the public homepage a fixed dark appearance using the app’s existing dark colors for the page, text, cards, borders, and buttons. Sign-in, sign-up, and the rest of the app follow the visitor’s existing theme preference.
- Set **The Dance Draft** as the large hero heading, with “A fantasy draft for March Madness” below it. Build the burnt-orange basketball out of monospace characters with open seams. Position it on the right at both screen sizes and let it crop at the phone’s right edge while the title stays readable. Sweep a brighter highlight over the ball every few seconds and show a still ball when reduced motion is enabled. Treat the artwork as decorative for assistive technology.
- Below the hero, show **How to play** and three compact examples. **Draft your teams** shows Nebraska on your roster. **Score on every win** shows Nebraska beating Texas 74–68. **Climb the standings** shows the win adding six points and moving you ahead of Alex, 18–16. Label the sequence as an example so the scores, seeds, and point values read as illustrative. Scoring is configured per league. Lay the cards out in a row when space allows and stack them on phones.
- Put **Sign up** immediately after the cards and link it to `/auth/sign-up`. Keep **Sign in** in the header and link it to `/auth/login`. Reuse the existing button and theme styles.

## Implementation scope

Serve the example from the homepage with static data. Apply the shared dark theme tokens to the homepage container and use page-scoped styling. Leave exact spacing, breakpoints, and character-generation details to implementation. Verify the homepage with both visitor theme preferences, phone and laptop layout, reduced motion, and the two auth links.
