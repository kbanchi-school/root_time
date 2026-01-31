
import { Point, GridMap } from '../types';

/**
 * BFS to find the shortest path between two points in the grid
 */
export function findShortestPath(map: GridMap, start: Point, end: Point): Point[] | null {
  const queue: { pos: Point; path: Point[] }[] = [{ pos: start, path: [start] }];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  while (queue.length > 0) {
    const { pos, path } = queue.shift()!;

    if (pos.x === end.x && pos.y === end.y) {
      return path;
    }

    const neighbors = [
      { x: pos.x + 1, y: pos.y },
      { x: pos.x - 1, y: pos.y },
      { x: pos.y + 1, y: pos.y }, // Wait, logic fix:
      { x: pos.x, y: pos.y + 1 },
      { x: pos.x, y: pos.y - 1 },
    ];

    // Correcting directions
    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];

    for (const { dx, dy } of directions) {
      const nx = pos.x + dx;
      const ny = pos.y + dy;

      if (
        nx >= 0 && nx < map.grid[0].length &&
        ny >= 0 && ny < map.grid.length &&
        map.grid[ny][nx] === 0 &&
        !visited.has(`${nx},${ny}`)
      ) {
        visited.add(`${nx},${ny}`);
        queue.push({ pos: { x: nx, y: ny }, path: [...path, { x: nx, y: ny }] });
      }
    }
  }

  return null;
}

/**
 * Calculate shortest path that visits all coins then the goal.
 * This is a variation of TSP. For small number of coins, we can use permutations.
 */
export function solveOptimalPath(map: GridMap): Point[] {
  const coins = map.coins;
  const start = map.start;
  const goal = map.goal;

  // Since coins are few (5), we could find permutations, but to keep it simple and performant
  // we'll greedily find the nearest coin until all are collected.
  let currentPos = start;
  let remainingCoins = [...coins];
  let fullPath: Point[] = [start];

  while (remainingCoins.length > 0) {
    let nearestCoinIdx = -1;
    let shortestSubPath: Point[] | null = null;

    for (let i = 0; i < remainingCoins.length; i++) {
      const p = findShortestPath(map, currentPos, remainingCoins[i]);
      if (p && (!shortestSubPath || p.length < shortestSubPath.length)) {
        shortestSubPath = p;
        nearestCoinIdx = i;
      }
    }

    if (shortestSubPath && nearestCoinIdx !== -1) {
      // Append path (excluding first element to avoid duplicates)
      fullPath.push(...shortestSubPath.slice(1));
      currentPos = remainingCoins[nearestCoinIdx];
      remainingCoins.splice(nearestCoinIdx, 1);
    } else {
      break; // No path to remaining coins
    }
  }

  const finalLeg = findShortestPath(map, currentPos, goal);
  if (finalLeg) {
    fullPath.push(...finalLeg.slice(1));
  }

  return fullPath;
}
