import assert from "node:assert/strict";
import test from "node:test";
import { getFinalWinner, getTeamStatuses } from "./season-results.ts";

function game({ slot = 32, status = 1, scores = [null, null], ids = ["home", "away"] } = {}) {
  function team(index) {
    return ids[index] && {
      tournamentTeamId: ids[index],
      teamName: ids[index],
      seed: index + 1,
      logoUrl: null,
      score: scores[index],
      playerName: null,
      playerProfilePic: null,
      pointsPerWin: null,
    };
  }

  return {
    id: String(slot),
    slot,
    round: 6 - Math.floor(Math.log2(slot)),
    region: slot >= 4 ? "East" : null,
    status,
    detail: null,
    homeTeam: team(0),
    awayTeam: team(1),
  };
}

test("a zero score still produces a final winner", () => {
  assert.equal(getFinalWinner(game({ status: 3, scores: [0, 81] }))?.tournamentTeamId, "away");
});

test("a missing or tied score leaves a final undecided", () => {
  assert.equal(getFinalWinner(game({ status: 3, scores: [null, 81] })), null);
  assert.equal(getFinalWinner(game({ status: 3, scores: [81, 81] })), null);
});

test("a winner awaiting advancement remains in play", () => {
  assert.equal(getTeamStatuses(["home"], { 16: game({ slot: 16, status: 3, scores: [81, 70] }) }).get("home"), "in-play");
});

test("the championship establishes a champion and an eliminated finalist", () => {
  const bracket = { 1: game({ slot: 1, status: 3, scores: [81, 70] }) };
  assert.deepEqual([...getTeamStatuses(["home", "away", "unknown"], bracket).values()], ["champion", "eliminated", "unavailable"]);
});

test("an unavailable bracket leaves team status unavailable", () => {
  assert.equal(getTeamStatuses(["home"], null).get("home"), "unavailable");
});

test("a team in a scheduled matchup with a TBD opponent remains in play", () => {
  assert.equal(getTeamStatuses(["home"], { 32: game({ ids: ["home", null] }) }).get("home"), "in-play");
});

test("a live score never eliminates the trailing team", () => {
  assert.equal(getTeamStatuses(["home"], { 32: game({ status: 2, scores: [40, 70] }) }).get("home"), "in-play");
});

test("an earlier confirmed loss takes precedence over a later appearance", () => {
  const bracket = { 16: game({ slot: 16, ids: ["home", null] }), 32: game({ status: 3, scores: [40, 70] }) };
  assert.equal(getTeamStatuses(["home"], bracket).get("home"), "eliminated");
});

test("an incomplete latest final leaves status unavailable despite an earlier win", () => {
  const bracket = { 16: game({ slot: 16, status: 3, scores: [null, 70] }), 32: game({ status: 3, scores: [81, 70] }) };
  assert.equal(getTeamStatuses(["home"], bracket).get("home"), "unavailable");
});
