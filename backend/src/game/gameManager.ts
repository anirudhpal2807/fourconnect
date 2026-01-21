import { v4 as uuidv4 } from 'uuid';
import { GameState, Player, Move } from '../types/game';
import { createBoard, makeMove, checkWin, isBoardFull } from './gameLogic';
import { BotAI } from '../bot/botAI';
import { emitEvent } from '../redis/producer';
import { saveGame, updateLeaderboard } from '../database/db';

const activeGames = new Map<string, GameState>();
const waitingPlayers = new Map<string, { username: string; socketId: string }>();
const MATCHMAKING_TIMEOUT = 10000; // unused in bot-only mode (kept for reference)
const RECONNECT_TIMEOUT = 30000; // 30 seconds

/**
 * Generate unique game ID
 */
function generateGameId(): string {
  return uuidv4();
}

/**
 * Create a bot player
 */
function createBotPlayer(gameId: string): Player {
  return {
    id: `bot-${gameId}`,
    username: 'Bot',
    socketId: 'bot',
    isBot: true,
  };
}

/**
 * Start a new game
 */
export function startGame(player1: Player, player2: Player): GameState {
  const gameId = generateGameId();
  const game: GameState = {
    id: gameId,
    board: createBoard(),
    currentPlayer: 1,
    players: [player1, player2],
    status: 'active',
    winner: null,
    startedAt: new Date(),
    lastMoveAt: new Date(),
  };
  
  activeGames.set(gameId, game);
  
  // Emit Kafka event
  emitEvent({
    type: 'GAME_STARTED',
    gameId,
    player1: player1.username,
    player2: player2.username,
    isBot: player2.isBot,
  });
  
  return game;
}

/**
 * Join matchmaking queue
 */
export function joinMatchmaking(username: string, socketId: string): GameState | null {
  // Bot-only mode: always start user vs bot immediately
  const player1: Player = {
    id: uuidv4(),
    username,
    socketId,
    isBot: false,
  };

  const player2 = createBotPlayer('bot-game');
  return startGame(player1, player2);
}

/**
 * Make a move in the game
 */
export function playMove(
  gameId: string,
  row: number,
  col: number,
  playerId: string
): { success: boolean; game?: GameState; move?: Move; error?: string } {
  const game = activeGames.get(gameId);
  if (!game) {
    return { success: false, error: 'Game not found' };
  }
  
  if (game.status !== 'active') {
    return { success: false, error: 'Game is not active' };
  }
  
  // Find player index
  const playerIndex = game.players.findIndex(p => p.id === playerId);
  if (playerIndex === -1) {
    return { success: false, error: 'Player not in game' };
  }
  
  const currentPlayerNum = game.currentPlayer;
  if (playerIndex !== currentPlayerNum - 1) {
    return { success: false, error: 'Not your turn' };
  }
  
  // Make the move
  const ok = makeMove(game.board, row, col, currentPlayerNum);
  if (!ok) {
    return { success: false, error: 'Invalid move' };
  }
  
  const move: Move = { row, col, player: currentPlayerNum };
  game.lastMoveAt = new Date();
  
  // Verify the move was placed correctly before checking win
  if (game.board[row][col] !== currentPlayerNum) {
    console.error(`Move validation failed: Expected player ${currentPlayerNum} at (${row}, ${col}), but found ${game.board[row][col]}`);
    return { success: false, error: 'Move validation failed' };
  }
  
  // Check for win - only check for the player who just moved
  const hasWon = checkWin(game.board, row, col, currentPlayerNum);
  console.log(`Win check for player ${currentPlayerNum} at (${row}, ${col}): ${hasWon}`);
  
  if (hasWon) {
    game.status = 'finished';
    game.winner = currentPlayerNum;
    console.log(`Game finished! Winner: Player ${currentPlayerNum} (${game.players[currentPlayerNum - 1].username})`);
    finishGame(game);
    return { success: true, game, move };
  }
  
  // Check for draw
  if (isBoardFull(game.board)) {
    game.status = 'finished';
    game.winner = null;
    finishGame(game);
    return { success: true, game, move };
  }
  
  // Switch turn
  game.currentPlayer = currentPlayerNum === 1 ? 2 : 1;
  
  // Emit Kafka event
  const movesCount = game.board.flat().filter(cell => cell !== 0).length;
  emitEvent({
    type: 'MOVE_PLAYED',
    gameId,
    player: game.players[playerIndex].username,
    row,
    col,
    moveNumber: movesCount,
  });
  
  return { success: true, game, move };
}

/**
 * Make bot move
 * Returns the result of the move for broadcasting
 */
export function makeBotMove(gameId: string): { success: boolean; game?: GameState; move?: Move; error?: string } | null {
  const game = activeGames.get(gameId);
  if (!game || game.status !== 'active') return null;
  
  const botPlayer = game.players.find(p => p.isBot);
  if (!botPlayer) return null;
  
  const botIndex = game.players.indexOf(botPlayer);
  const botNum = botIndex + 1;
  const opponentNum = botNum === 1 ? 2 : 1;
  
  const botAI = new BotAI(botNum, opponentNum);
  const best = botAI.getBestMove(game.board);
  return playMove(gameId, best.row, best.col, botPlayer.id);
}

/**
 * Finish game and save to database
 */
async function finishGame(game: GameState): Promise<void> {
  const finishedAt = new Date();
  const winnerUsername = game.winner 
    ? game.players[game.winner - 1].username 
    : null;
  
  const movesCount = game.board.flat().filter(cell => cell !== 0).length;
  
  // Save to database
  await saveGame(
    game.id,
    game.players[0].username,
    game.players[1].username,
    game.players[0].isBot ? null : game.players[0].id,
    game.players[1].isBot ? null : game.players[1].id,
    winnerUsername,
    game.status,
    game.startedAt,
    finishedAt,
    movesCount
  );
  
  // Update leaderboard
  if (winnerUsername) {
    await updateLeaderboard(winnerUsername, true);
    const loserUsername = game.players.find(p => p.username !== winnerUsername)?.username;
    if (loserUsername && !loserUsername.includes('Bot')) {
      await updateLeaderboard(loserUsername, false);
    }
  } else {
    // Draw - update both players
    for (const player of game.players) {
      if (!player.isBot) {
        await updateLeaderboard(player.username, false);
      }
    }
  }
  
  // Emit Kafka event
  const duration = Math.floor((finishedAt.getTime() - game.startedAt.getTime()) / 1000);
  emitEvent({
    type: 'GAME_FINISHED',
    gameId: game.id,
    winner: winnerUsername,
    status: game.status,
    duration,
    movesCount,
  });
  
  // Remove from active games after a delay
  setTimeout(() => {
    activeGames.delete(game.id);
  }, 60000); // Keep for 1 minute for reconnection
}

/**
 * Handle player disconnect
 */
export function handleDisconnect(gameId: string, playerId: string): void {
  const game = activeGames.get(gameId);
  if (!game || game.status !== 'active') return;
  
  const player = game.players.find(p => p.id === playerId);
  if (!player || player.isBot) return;
  
  game.disconnectedPlayer = playerId;
  
  // Emit Kafka event
  emitEvent({
    type: 'PLAYER_DISCONNECTED',
    gameId,
    player: player.username,
  });
  
  // Set reconnect timeout
  game.disconnectTimer = setTimeout(() => {
    // Forfeit game
    game.status = 'forfeited';
    game.winner = game.players.findIndex(p => p.id !== playerId) + 1;
    if (game.winner === 0) game.winner = 1;
    
    finishGame(game);
  }, RECONNECT_TIMEOUT);
}

/**
 * Handle player reconnect
 */
export function handleReconnect(gameId: string, playerId: string, newSocketId: string): GameState | null {
  const game = activeGames.get(gameId);
  if (!game) return null;
  
  const player = game.players.find(p => p.id === playerId);
  if (!player) return null;
  
  if (game.disconnectedPlayer === playerId && game.disconnectTimer) {
    clearTimeout(game.disconnectTimer);
    game.disconnectedPlayer = undefined;
    game.disconnectTimer = undefined;
    
    // Update socket ID
    player.socketId = newSocketId;
    
    // Emit Kafka event
    emitEvent({
      type: 'PLAYER_RECONNECTED',
      gameId,
      player: player.username,
    });
    
    return game;
  }
  
  return null;
}

/**
 * Get game by ID
 */
export function getGame(gameId: string): GameState | undefined {
  return activeGames.get(gameId);
}

/**
 * Find game by player username
 */
export function findGameByUsername(username: string): GameState | undefined {
  for (const game of activeGames.values()) {
    if (game.players.some(p => p.username === username && !p.isBot)) {
      return game;
    }
  }
  return undefined;
}

export { activeGames };

