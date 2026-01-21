import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { GameState } from '../types/game';

// Socket.io automatically handles ws:// and wss:// conversion

export function useWebSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const gameStateRef = useRef<GameState | null>(null);

  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      upgrade: true,
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setError(null);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    newSocket.on('connect_error', (err) => {
      console.error('Connection error:', err);
      setError('Failed to connect to server');
    });

    newSocket.on('GAME_STARTED', (data: GameState) => {
      console.log('Game started:', data);
      const startedState: GameState = { ...data, winner: null };
      setGameState(startedState);
      gameStateRef.current = startedState;
      setWaiting(false);
      setError(null);
    });

    newSocket.on('WAITING_FOR_OPPONENT', () => {
      setWaiting(true);
    });

    newSocket.on('MOVE_MADE', (data: { board: number[][]; move?: any; currentPlayer: number }) => {
      if (gameStateRef.current) {
        const updatedState = {
          ...gameStateRef.current,
          board: data.board,
          currentPlayer: data.currentPlayer,
        };
        setGameState(updatedState);
        gameStateRef.current = updatedState;
      }
    });

    newSocket.on('TURN_CHANGED', (data: { currentPlayer: number }) => {
      if (gameStateRef.current) {
        const updatedState = {
          ...gameStateRef.current,
          currentPlayer: data.currentPlayer,
        };
        setGameState(updatedState);
        gameStateRef.current = updatedState;
      }
    });

    newSocket.on('GAME_OVER', (data: { winner: string | null; status: string; board: number[][] }) => {
      if (gameStateRef.current) {
        const updatedState = {
          ...gameStateRef.current,
          board: data.board,
          status: data.status as any,
          winner: data.winner,
        };
        setGameState(updatedState);
        gameStateRef.current = updatedState;
      }
    });

    newSocket.on('PLAYER_DISCONNECTED', () => {
      setError('Opponent disconnected. Waiting for reconnection...');
    });

    newSocket.on('ERROR', (data: { message: string }) => {
      setError(data.message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const joinGame = (username: string) => {
    if (socket) {
      // Reset state first
      setGameState(null);
      gameStateRef.current = null;
      setError(null);
      // Then join game
      socket.emit('JOIN_GAME', { username });
      setWaiting(true);
    }
  };

  const makeMove = (row: number, col: number) => {
    if (socket && gameStateRef.current) {
      socket.emit('MAKE_MOVE', { row, col });
    }
  };

  const reconnect = (username: string, gameId?: string) => {
    if (socket) {
      socket.emit('RECONNECT', { username, gameId });
    }
  };

  const checkBotGame = (username: string) => {
    if (socket) {
      socket.emit('CHECK_BOT_GAME', { username });
    }
  };

  const resetGame = () => {
    setGameState(null);
    gameStateRef.current = null;
    setWaiting(false);
    setError(null);
  };

  return {
    socket,
    gameState,
    error,
    waiting,
    joinGame,
    makeMove,
    reconnect,
    checkBotGame,
    resetGame,
  };
}



