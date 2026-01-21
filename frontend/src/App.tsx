import { useState, useEffect } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { GameBoard } from './components/GameBoard';
import { Leaderboard } from './components/Leaderboard';
import './App.css';

type View = 'login' | 'game' | 'leaderboard';

function App() {
  const [view, setView] = useState<View>('login');
  const [username, setUsername] = useState('');
  const [savedUsername, setSavedUsername] = useState('');
  const { gameState, error, waiting, joinGame, makeMove, resetGame } = useWebSocket();

  useEffect(() => {
    // Check for saved username
    const saved = localStorage.getItem('connectFourUsername');
    if (saved) {
      setSavedUsername(saved);
    }
  }, []);

  // Removed: Bot game check - backend now immediately starts bot game

  useEffect(() => {
    if (gameState) {
      setView('game');
    } else if (waiting) {
      setView('game'); // Show waiting screen
    }
  }, [gameState, waiting]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      localStorage.setItem('connectFourUsername', username);
      setSavedUsername(username);
      joinGame(username);
    }
  };

  const handleCellClick = (row: number, col: number) => {
    if (gameState && gameState.status === 'active') {
      const currentPlayer = gameState.players[gameState.currentPlayer - 1];
      if (currentPlayer.username === savedUsername && !currentPlayer.isBot) {
        makeMove(row, col);
      }
    }
  };

  const handleNewGame = () => {
    if (!savedUsername) {
      resetGame();
      setView('login');
      return;
    }
    // Reset and join new game
    resetGame();
    // Small delay to ensure state is reset before joining
    setTimeout(() => {
      joinGame(savedUsername);
    }, 100);
  };

  const getWinnerMessage = () => {
    if (!gameState) return '';
    if (gameState.status === 'finished') {
      if (!gameState.winner) return 'Draw!';
      return gameState.winner === savedUsername ? 'You won!' : `You lost! Winner: ${gameState.winner}`;
    }
    if (gameState.status === 'forfeited') {
      if (!gameState.winner) return 'Game forfeited.';
      return gameState.winner === savedUsername ? 'Opponent forfeited. You won!' : 'You forfeited. You lost!';
    }
    return '';
  };

  if (view === 'login') {
    return (
      <div className="app-container">
        <div className="login-card">
          <h1>Connect Four</h1>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="username-input"
              autoFocus
            />
            <button type="submit" className="play-button">
              Play
            </button>
          </form>
          <button onClick={() => setView('leaderboard')} className="leaderboard-button">
            View Leaderboard
          </button>
        </div>
      </div>
    );
  }

  if (view === 'leaderboard') {
    return (
      <div className="app-container">
        <div style={{ width: '100%' }}>
          <button onClick={() => setView('login')} className="back-button">
            ← Back
          </button>
          <Leaderboard />
        </div>
      </div>
    );
  }

  if (view === 'game' && gameState && !waiting) {
    const currentPlayer = gameState.players[gameState.currentPlayer - 1];
    const isMyTurn = currentPlayer.username === savedUsername && !currentPlayer.isBot;

    return (
      <div className="app-container">
        <div className="game-container">
          <div className="game-header">
            <h1>Connect Four</h1>
            <div className="players-info">
              <div className={`player ${gameState.players[0].username === savedUsername ? 'you' : ''}`}>
                {gameState.players[0].username} {gameState.players[0].username === savedUsername && '(You)'}
              </div>
              <div>vs</div>
              <div className={`player ${gameState.players[1].username === savedUsername ? 'you' : ''}`}>
                {gameState.players[1].username} {gameState.players[1].username === savedUsername && '(You)'}
              </div>
            </div>
            {gameState.status === 'active' && (
              <div className="turn-indicator">
                {isMyTurn ? (
                  <strong style={{ color: '#4caf50' }}>Your turn!</strong>
                ) : (
                  <span>{currentPlayer.username}'s turn</span>
                )}
              </div>
            )}
            {error && <div className="error-message">{error}</div>}
            {(gameState.status === 'finished' || gameState.status === 'forfeited') && (
              <div className="game-over-message">
                {getWinnerMessage()}
                <button onClick={handleNewGame} className="new-game-button">
                  New Game
                </button>
              </div>
            )}
          </div>
          <GameBoard
            gameState={gameState}
            currentPlayerUsername={savedUsername}
            onCellClick={handleCellClick}
          />
          <button onClick={() => setView('leaderboard')} className="leaderboard-button" style={{ marginTop: '20px' }}>
            View Leaderboard
          </button>
        </div>
      </div>
    );
  }

  if (waiting && !gameState) {
    return (
      <div className="app-container">
        <div className="login-card">
          <h1>Connect Four</h1>
          <p>Starting game...</p>
          <button onClick={() => { resetGame(); setView('login'); }} className="back-button" style={{ marginTop: '20px' }}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="login-card">
        <h1>Connect Four</h1>
        <p>Loading...</p>
      </div>
    </div>
  );
}

export default App;



