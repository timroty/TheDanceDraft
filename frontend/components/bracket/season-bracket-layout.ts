export const SEASON_CARD_WIDTH = 160;
export const SEASON_CARD_HEIGHT = 100;
export const SEASON_CARD_STATUS_HEIGHT = 16;

type Point = { x: number; y: number };
type SeasonBracketLayout = {
  width: number;
  height: number;
  cards: Map<number, Point>;
  connections: { from: number; to: number; points: Point[] }[];
  rounds: { round: number; x: number }[];
  regions: { root: number; label: Point }[];
};

export function getSeasonBracketLayout(): SeasonBracketLayout {
  const padding = 8;
  const columnPitch = SEASON_CARD_WIDTH + 18;
  const openingPitch = SEASON_CARD_HEIGHT + 16;
  const firstCardY = 28 + SEASON_CARD_HEIGHT / 2;
  const secondRegionOffset = 8 * openingPitch + 24;
  const cardX = (column: number) => padding + SEASON_CARD_WIDTH / 2 + column * columnPitch;
  const cards = new Map<number, Point>();

  function placeRegionSlot(slot: number, column: number, direction: number, firstY: number, games: number): Point {
    let y = firstY;
    if (games > 1) {
      const upper = placeRegionSlot(slot * 2, column - direction, direction, firstY, games / 2);
      const lower = placeRegionSlot(slot * 2 + 1, column - direction, direction, firstY + games / 2 * openingPitch, games / 2);
      y = (upper.y + lower.y) / 2;
    }
    const point = { x: cardX(column), y };
    cards.set(slot, point);
    return point;
  }

  const regions = [4, 5, 6, 7].map((root) => {
    const left = root < 6;
    const firstY = firstCardY + (root % 2) * secondRegionOffset;
    placeRegionSlot(root, left ? 3 : 7, left ? 1 : -1, firstY, 8);
    return {
      root,
      label: { x: cardX(left ? 0 : 10), y: firstY - SEASON_CARD_HEIGHT / 2 - 22 },
    };
  });

  for (const [slot, column] of [[2, 4], [3, 6]]) {
    const upper = cards.get(slot * 2)!;
    const lower = cards.get(slot * 2 + 1)!;
    cards.set(slot, { x: cardX(column), y: (upper.y + lower.y) / 2 });
  }
  cards.set(1, { x: cardX(5), y: (cards.get(2)!.y + cards.get(3)!.y) / 2 });

  // The footer sits below both teams. Anchor to the middle of their 1 px divider.
  const dividerOffset = (SEASON_CARD_STATUS_HEIGHT + 1) / 2;
  const connections = [];
  for (const [from, start] of cards) {
    if (from === 1) continue;
    const to = from >> 1;
    const end = cards.get(to)!;
    const edge = Math.sign(end.x - start.x) * SEASON_CARD_WIDTH / 2;
    const middle = (start.x + end.x) / 2;
    const startY = start.y - dividerOffset;
    const endY = end.y - dividerOffset;
    connections.push({
      from,
      to,
      points: [
        { x: start.x + edge, y: startY },
        { x: middle, y: startY },
        { x: middle, y: endY },
        { x: end.x - edge, y: endY },
      ],
    });
  }

  return {
    width: padding * 2 + 10 * columnPitch + SEASON_CARD_WIDTH,
    height: firstCardY + secondRegionOffset + 7 * openingPitch + SEASON_CARD_HEIGHT / 2 + padding,
    cards,
    connections,
    rounds: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((round, column) => ({ round, x: cardX(column) })),
    regions,
  };
}
