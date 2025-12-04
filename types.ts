export enum ArenaSize {
  SMALL = 10,
  MEDIUM = 15,
  LARGE = 20
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  WON = 'WON'
}

export interface Coordinate {
  x: number;
  y: number;
}

export interface ScoreEntry {
  points: number;
  date: string;
  size: string;
}

export const STORAGE_KEY = 'snake_game_scores_v1';