
export type CellType = 'path' | 'wall' | 'start' | 'goal' | 'coin';

export interface Point {
  x: number;
  y: number;
}

export interface GameState {
  playerPos: Point;
  visitedPath: Point[];
  collectedCoins: number;
  totalCoins: number;
  isFinished: boolean;
  moves: number;
  showHint: boolean;
}

export interface GridMap {
  grid: number[][]; // 0: path, 1: wall
  start: Point;
  goal: Point;
  coins: Point[];
}
