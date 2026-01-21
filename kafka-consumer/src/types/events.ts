export type GameEvent = 
  | { type: 'GAME_STARTED'; gameId: string; player1: string; player2: string; isBot: boolean; timestamp: string }
  | { type: 'MOVE_PLAYED'; gameId: string; player: string; row: number; col: number; moveNumber: number; timestamp: string }
  | { type: 'GAME_FINISHED'; gameId: string; winner: string | null; status: string; duration: number; movesCount: number; timestamp: string }
  | { type: 'PLAYER_DISCONNECTED'; gameId: string; player: string; timestamp: string }
  | { type: 'PLAYER_RECONNECTED'; gameId: string; player: string; timestamp: string };



