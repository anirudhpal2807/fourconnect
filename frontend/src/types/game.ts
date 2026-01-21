export type Player = {
  username: string;
  isBot: boolean;
};

export type GameState = {
  gameId: string;
  board: number[][];
  players: Player[];
  currentPlayer: number;
  status: 'waiting' | 'active' | 'finished' | 'forfeited';
  winner?: string | null;
};

export type LeaderboardEntry = {
  username: string;
  wins: number;
  games_played: number;
};



