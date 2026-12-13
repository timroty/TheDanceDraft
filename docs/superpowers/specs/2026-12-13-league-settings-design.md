# League settings

## Goal

Give the league commissioner a place to rename the league and review its full roster. Keep each member’s display name and profile picture in the existing Settings tab.

## Approaches

- Add a commissioner section to the existing Settings page. This would reuse the route and keep the two new features one click from Overview. It would also put personal settings and future league administration on the same page.
- Add a commissioner-only Manage league tab at `/leagues/[leagueId]/manage`. This adds a navigation item for commissioners and gives them a dedicated place for future season creation, draft scheduling, player status changes, the league avatar, and invitations. We chose this approach.

The first release covers the league name and a read-only roster. The future actions above are outside its scope.

## Page and access

The league navigation shows Overview, Settings for members with a player profile, and Manage league for the commissioner. The commissioner can open Manage league even without a player profile. The server checks the signed-in user against the league’s `commissioner_id` before loading the roster. A signed-in viewer who opens the URL without that role returns to the league overview.

The existing Settings route continues to edit the viewer’s own display name and profile picture.

## Rename the league

Show the current name in a League name field with its own Save league name button. Trim surrounding whitespace and require a non-empty name. Save only the name and use the existing database policy for commissioner-only writes. Confirm success only after the update succeeds, then refresh the league heading. On failure, keep the entered name and show an error.

## View players

List players for the league across all seasons, using the existing `league_player.active` flag. Include player records with and without a linked sign-in account. Show player names alphabetically within each group. Active players are visible by default, with an empty state when the group is empty. If inactive players exist, show a collapsed Inactive players (N) disclosure that the commissioner can open by keyboard or pointer. Give the roster its own load error so the name form can still be used.

## Verification

Check that a commissioner can rename the league, see the new title, and expand the inactive roster. Verify that a commissioner without a player profile can reach Manage league, that a regular member still has access to personal Settings, and that direct access and rename attempts by a non-commissioner are denied. Exercise a blank name, a failed save, and an empty roster.
