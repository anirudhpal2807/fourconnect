import { GameState } from '../types/game';

const BOARD_WIDTH = 7;
const BOARD_HEIGHT = 6;

interface GameBoardProps {
  gameState: GameState;
  currentPlayerUsername: string;
  onCellClick: (row: number, col: number) => void;
}

export function GameBoard({ gameState, currentPlayerUsername, onCellClick }: GameBoardProps) {
  const isCurrentPlayerTurn = () => {
    const currentPlayer = gameState.players[gameState.currentPlayer - 1];
    return currentPlayer.username === currentPlayerUsername;
  };

  const canMakeMove = () => {
    return gameState.status === 'active' && isCurrentPlayerTurn();
  };

  const getCellColor = (value: number) => {
    if (value === 0) return '#e0e0e0';
    if (value === 1) return '#f44336'; // Red
    return '#2196f3'; // Blue
  };

  const isCellEmpty = (row: number, col: number) => {
    return gameState.board[row][col] === 0;
  };

  const handleCell = (row: number, col: number) => {
    if (!canMakeMove()) return;
    if (!isCellEmpty(row, col)) return;
    onCellClick(row, col);
  };

  const getCellStyle = (row: number, col: number) => {
    const canClick = canMakeMove() && isCellEmpty(row, col);
    return {
      width: '60px',
      height: '60px',
      backgroundColor: getCellColor(gameState.board[row][col]),
      borderRadius: '50%',
      border: '2px solid #fff',
      cursor: canClick ? 'pointer' : canMakeMove() ? 'not-allowed' : 'default',
      opacity: isCellEmpty(row, col) ? 1 : 0.95,
      transition: 'all 0.2s ease',
      transform: canClick ? 'scale(1)' : 'scale(1)',
    };
  };

  const handleCellHover = (e: React.MouseEvent<HTMLDivElement>, canClick: boolean) => {
    if (canClick) {
      e.currentTarget.style.transform = 'scale(1.1)';
      e.currentTarget.style.boxShadow = '0 0 10px rgba(76, 175, 80, 0.5)';
    }
  };

  const handleCellLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'scale(1)';
    e.currentTarget.style.boxShadow = 'none';
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-block',
          backgroundColor: '#1976d2',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${BOARD_WIDTH}, 60px)`, gap: '5px' }}>
          {Array.from({ length: BOARD_HEIGHT }).map((_, row) =>
            Array.from({ length: BOARD_WIDTH }).map((_, col) => {
              const canClick = canMakeMove() && isCellEmpty(row, col);
              return (
                <div
                  key={`${row}-${col}`}
                  onClick={() => handleCell(row, col)}
                  onMouseEnter={(e) => handleCellHover(e, canClick)}
                  onMouseLeave={handleCellLeave}
                  style={getCellStyle(row, col)}
                  title={canClick ? `Place at (${row + 1},${col + 1})` : !isCellEmpty(row, col) ? 'Cell already filled' : 'Not your turn'}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}



