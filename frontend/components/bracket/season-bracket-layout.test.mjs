import assert from "node:assert/strict";
import test from "node:test";
import {
  getSeasonBracketLayout,
  SEASON_CARD_HEIGHT,
  SEASON_CARD_WIDTH,
} from "./season-bracket-layout.ts";

test("every slot advances to its parent from edge center to edge center", () => {
  const { cards, connections } = getSeasonBracketLayout();
  assert.equal(cards.size, 63);
  assert.equal(connections.length, 62);
  assert.equal(new Set(connections.map(({ from }) => from)).size, 62);
  for (const { from, to, points } of connections) {
    assert.equal(from >> 1, to);
    const start = cards.get(from);
    const end = cards.get(to);
    const direction = Math.sign(end.x - start.x);
    assert.deepEqual(points.at(0), { x: start.x + direction * SEASON_CARD_WIDTH / 2, y: start.y });
    assert.deepEqual(points.at(-1), { x: end.x - direction * SEASON_CARD_WIDTH / 2, y: end.y });
    for (let i = 1; i < points.length; i++) {
      assert.ok(points[i].x === points[i - 1].x || points[i].y === points[i - 1].y);
    }
  }
  for (const [from, to] of [[4, 2], [5, 2], [6, 3], [7, 3], [2, 1], [3, 1]]) {
    assert.ok(connections.some((connection) => connection.from === from && connection.to === to));
  }
});

test("the finals share a row and opening games have space between them", () => {
  const { cards } = getSeasonBracketLayout();
  assert.ok(cards.get(2).x < cards.get(1).x && cards.get(1).x < cards.get(3).x);
  assert.equal(cards.get(2).y, cards.get(1).y);
  assert.equal(cards.get(3).y, cards.get(1).y);
  assert.ok(cards.get(33).y - cards.get(32).y >= SEASON_CARD_HEIGHT);
});
