
import { SnakeOrLadder } from './types';

export const GRID_SIZE = 10;
export const BOARD_SIZE = 600;
export const CELL_SIZE = BOARD_SIZE / GRID_SIZE;

export const SNAKES_AND_LADDERS: SnakeOrLadder[] = [
  // Coins (Ladders) - Climbing up
  { start: 2, end: 38, type: 'COIN' },
  { start: 7, end: 14, type: 'COIN' },
  { start: 8, end: 31, type: 'COIN' },
  { start: 15, end: 26, type: 'COIN' },
  { start: 21, end: 42, type: 'COIN' },
  { start: 28, end: 84, type: 'COIN' },
  { start: 36, end: 44, type: 'COIN' },
  { start: 41, end: 59, type: 'COIN' }, // Added
  { start: 51, end: 67, type: 'COIN' },
  { start: 54, end: 73, type: 'COIN' }, // Added
  { start: 71, end: 91, type: 'COIN' },
  { start: 78, end: 98, type: 'COIN' },
  { start: 87, end: 94, type: 'COIN' },

  // Snakes - Sliding down
  { start: 16, end: 6, type: 'SNAKE' },
  { start: 33, end: 5, type: 'SNAKE' }, // Added
  { start: 46, end: 25, type: 'SNAKE' },
  { start: 49, end: 11, type: 'SNAKE' },
  { start: 62, end: 19, type: 'SNAKE' },
  { start: 64, end: 60, type: 'SNAKE' },
  { start: 74, end: 53, type: 'SNAKE' },
  { start: 89, end: 68, type: 'SNAKE' },
  { start: 92, end: 88, type: 'SNAKE' },
  { start: 95, end: 75, type: 'SNAKE' },
  { start: 99, end: 80, type: 'SNAKE' },
];

export const getCoords = (pos: number): { x: number; y: number } => {
  if (pos <= 0) return { x: CELL_SIZE / 2, y: BOARD_SIZE - CELL_SIZE / 2 };
  const zeroBased = Math.min(pos - 1, 99);
  const row = Math.floor(zeroBased / GRID_SIZE);
  const col = zeroBased % GRID_SIZE;
  
  // Boustrophedon (snake-like) grid: Row 0 is L->R, Row 1 is R->L
  const actualCol = row % 2 === 0 ? col : GRID_SIZE - 1 - col;
  const actualRow = GRID_SIZE - 1 - row;
  
  return {
    x: actualCol * CELL_SIZE + CELL_SIZE / 2,
    y: actualRow * CELL_SIZE + CELL_SIZE / 2,
  };
};
