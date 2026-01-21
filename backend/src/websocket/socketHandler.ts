import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import {
  joinMatchmaking,
  playMove,
  handleDisconnect as handlePlayerDisconnect,
  handleReconnect,
  findGameByUsername,
  getGame,
  makeBotMove,
  activeGames,
} from '../game/gameManager';
import { GameState } from '../types/game';

interface SocketData {
  username?: string;
  gameId?: string;
  playerId?: string;
}

export function initializeWebSocket(server: HTTPServer): SocketIOServer {
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join game / matchmaking
    socket.on('JOIN_GAME', async (data: { username: string }) => {
      try {
        const { username } = data;
        if (!username || username.trim() === '') {
          socket.emit('ERROR', { message: 'Username is required' });
          return;
        }

        // Check if player has an active game
        const existingGame = findGameByUsername(username);
        if (existingGame) {
          // Reconnect to existing game
          const player = existingGame.players.find(p => p.username === username && !p.isBot);
          if (player) {
            const reconnectedGame = handleReconnect(existingGame.id, player.id, socket.id);
            if (reconnectedGame) {
              socket.data.username = username;
              socket.data.gameId = reconnectedGame.id;
              socket.data.playerId = player.id;
              socket.join(reconnectedGame.id);
              socket.emit('GAME_STARTED', {
                gameId: reconnectedGame.id,
                board: reconnectedGame.board,
                players: reconnectedGame.players.map(p => ({ username: p.username, isBot: p.isBot })),
                currentPlayer: reconnectedGame.currentPlayer,
                status: reconnectedGame.status,
              });
              return;
            }
          }
        }

        // Join matchmaking - bot game starts immediately
        socket.data.username = username;
        const game = joinMatchmaking(username, socket.id);

        console.log(`[JOIN_GAME] User: ${username}, Game created: ${game ? 'YES' : 'NO'}`);

        if (game) {
          // Game started immediately (bot game)
          socket.data.gameId = game.id;
          const player = game.players.find(p => p.username === username);
          socket.data.playerId = player?.id;
          socket.join(game.id);

          console.log(`[GAME_STARTED] Emitting to socket ${socket.id}, gameId: ${game.id}, players: ${game.players.map(p => p.username).join(' vs ')}`);

          // Notify player immediately
          socket.emit('GAME_STARTED', {
            gameId: game.id,
            board: game.board,
            players: game.players.map(p => ({ username: p.username, isBot: p.isBot })),
            currentPlayer: game.currentPlayer,
            status: game.status,
          });
        } else {
          // This should never happen in bot-only mode, but handle it
          console.error(`[JOIN_GAME] ERROR: Game not created for ${username}`);
          socket.emit('WAITING_FOR_OPPONENT', { message: 'Waiting for opponent...' });
        }
      } catch (error) {
        console.error('Error in JOIN_GAME:', error);
        socket.emit('ERROR', { message: 'Failed to join game' });
      }
    });

    // Handle bot game start (from matchmaking timeout)
    socket.on('CHECK_BOT_GAME', (data: { username: string }) => {
      const game = findGameByUsername(data.username);
      if (game && game.players.some(p => p.isBot)) {
        socket.data.username = data.username;
        socket.data.gameId = game.id;
        const player = game.players.find(p => p.username === data.username);
        socket.data.playerId = player?.id;
        socket.join(game.id);
        socket.emit('GAME_STARTED', {
          gameId: game.id,
          board: game.board,
          players: game.players.map(p => ({ username: p.username, isBot: p.isBot })),
          currentPlayer: game.currentPlayer,
          status: game.status,
        });
      }
    });

    // Make a move
    socket.on('MAKE_MOVE', (data: { row: number; col: number }) => {
      try {
        const { gameId, playerId } = socket.data;
        if (!gameId || !playerId) {
          socket.emit('ERROR', { message: 'Not in a game' });
          return;
        }

        const result = playMove(gameId, data.row, data.col, playerId);
        if (!result.success) {
          socket.emit('ERROR', { message: result.error || 'Invalid move' });
          return;
        }

        if (result.game && result.move) {
          // Broadcast move to all players in the game
          io.to(gameId).emit('MOVE_MADE', {
            board: result.game.board,
            move: result.move,
            currentPlayer: result.game.currentPlayer,
          });

          // Check if game is over
          if (result.game.status === 'finished' || result.game.status === 'forfeited') {
            io.to(gameId).emit('GAME_OVER', {
              winner: result.game.winner
                ? result.game.players[result.game.winner - 1].username
                : null,
              status: result.game.status,
              board: result.game.board,
            });
          } else {
            // Emit turn change
            io.to(gameId).emit('TURN_CHANGED', {
              currentPlayer: result.game.currentPlayer,
            });

            // If next player is bot, make bot move
            const nextPlayer = result.game.players[result.game.currentPlayer - 1];
            if (nextPlayer && nextPlayer.isBot) {
              setTimeout(() => {
                makeBotMoveAndBroadcast(io, gameId);
              }, 500);
            }
          }
        }
      } catch (error) {
        console.error('Error in MAKE_MOVE:', error);
        socket.emit('ERROR', { message: 'Failed to make move' });
      }
    });

    // Reconnect to game
    socket.on('RECONNECT', (data: { username: string; gameId?: string }) => {
      try {
        const { username, gameId } = data;
        let game: GameState | undefined;

        if (gameId) {
          game = getGame(gameId);
        } else {
          game = findGameByUsername(username);
        }

        if (!game) {
          socket.emit('ERROR', { message: 'Game not found' });
          return;
        }

        const player = game.players.find(p => p.username === username && !p.isBot);
        if (!player) {
          socket.emit('ERROR', { message: 'Player not found in game' });
          return;
        }

        const reconnectedGame = handleReconnect(game.id, player.id, socket.id);
        if (reconnectedGame) {
          socket.data.username = username;
          socket.data.gameId = reconnectedGame.id;
          socket.data.playerId = player.id;
          socket.join(reconnectedGame.id);
          socket.emit('GAME_STARTED', {
            gameId: reconnectedGame.id,
            board: reconnectedGame.board,
            players: reconnectedGame.players.map(p => ({ username: p.username, isBot: p.isBot })),
            currentPlayer: reconnectedGame.currentPlayer,
            status: reconnectedGame.status,
          });
        } else {
          socket.emit('ERROR', { message: 'Failed to reconnect' });
        }
      } catch (error) {
        console.error('Error in RECONNECT:', error);
        socket.emit('ERROR', { message: 'Failed to reconnect' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      const { gameId, playerId } = socket.data;
      if (gameId && playerId) {
        handlePlayerDisconnect(gameId, playerId);
        const game = getGame(gameId);
        if (game) {
          io.to(gameId).emit('PLAYER_DISCONNECTED', {
            message: 'Opponent disconnected. Reconnecting...',
          });
        }
      }
    });

    // Handle bot move broadcast (called from gameManager after bot move)
    // This is handled internally when makeBotMove is called
  });

  // Helper function to broadcast bot moves
  setInterval(() => {
    // Check for bot moves that need to be broadcast
    // This is handled in playMove function, but we can add a check here if needed
  }, 100);

  return io;
}

// Helper function to make bot move and broadcast
function makeBotMoveAndBroadcast(io: SocketIOServer, gameId: string): void {
  const result = makeBotMove(gameId);
  if (result && result.game && result.move) {
    // Broadcast bot move
    io.to(gameId).emit('MOVE_MADE', {
      board: result.game.board,
      move: result.move,
      currentPlayer: result.game.currentPlayer,
    });

    // Check if game is over
    if (result.game.status === 'finished' || result.game.status === 'forfeited') {
      io.to(gameId).emit('GAME_OVER', {
        winner: result.game.winner
          ? result.game.players[result.game.winner - 1].username
          : null,
        status: result.game.status,
        board: result.game.board,
      });
    } else {
      // Emit turn change
      io.to(gameId).emit('TURN_CHANGED', {
        currentPlayer: result.game.currentPlayer,
      });

      // If next player is also bot (shouldn't happen, but handle it)
      const nextPlayer = result.game.players[result.game.currentPlayer - 1];
      if (nextPlayer && nextPlayer.isBot) {
        setTimeout(() => {
          makeBotMoveAndBroadcast(io, gameId);
        }, 500);
      }
    }
  }
}

