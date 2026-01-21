export type Player = {
  id: string;
  username: string;
  socketId: string;
  isBot: boolean;
};

export type GameState = {
  id: string;
  board: number[][];
  currentPlayer: number;
  players: Player[];
  status: 'waiting' | 'active' | 'finished' | 'forfeited';
  winner: number | null;
  startedAt: Date;
  lastMoveAt: Date;
  disconnectedPlayer?: string;
  disconnectTimer?: NodeJS.Timeout;
};

export type Move = {
  row: number;
  col: number;
  player: number;
};

export const BOARD_WIDTH = 7;
export const BOARD_HEIGHT = 6;
export const WIN_LENGTH = 4;



