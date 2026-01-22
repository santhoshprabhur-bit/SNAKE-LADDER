
export type PlayerType = 'HUMAN' | 'BOT';

export interface Player {
  id: PlayerType;
  name: string;
  position: number; // 1-100
  color: string;
  tokenType: 'knight' | 'robot';
}

export interface SnakeOrLadder {
  start: number;
  end: number;
  type: 'SNAKE' | 'COIN';
}

export interface GameLog {
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'DANGER';
  id: string;
}

export interface Point {
  x: number;
  y: number;
}
