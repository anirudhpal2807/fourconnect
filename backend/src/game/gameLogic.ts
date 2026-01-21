import { BOARD_WIDTH, BOARD_HEIGHT, WIN_LENGTH } from '../types/game';

/**
 * Creates an empty game board
 */
export function createBoard(): number[][] {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(0));
}

/**
 * Makes a move on the board
 * Free placement mode: user/bot can place on ANY empty cell
 * Returns true if move applied, false if invalid
 */
export function makeMove(board: number[][], row: number, col: number, player: number): boolean {
  if (row < 0 || row >= BOARD_HEIGHT) return false;
  if (col < 0 || col >= BOARD_WIDTH) return false;
  if (board[row][col] !== 0) return false;
  board[row][col] = player;
  return true;
}

/**
 * Checks if a player has won the game
 * Checks horizontal, vertical, and both diagonals
 * Only returns true if exactly 4 or more pieces are connected in a straight line
 */
export function checkWin(board: number[][], row: number, column: number, player: number): boolean {
  // Validate inputs
  if (row < 0 || row >= BOARD_HEIGHT || column < 0 || column >= BOARD_WIDTH) {
    return false;
  }
  
  // Verify the cell actually has the player's piece
  if (board[row][column] !== player) {
    return false;
  }
  
  // Horizontal check - count consecutive pieces left and right
  let count = 1;
  for (let c = column - 1; c >= 0 && board[row][c] === player; c--) count++;
  for (let c = column + 1; c < BOARD_WIDTH && board[row][c] === player; c++) count++;
  if (count >= WIN_LENGTH) {
    console.log(`Win detected: Horizontal - Player ${player} at (${row}, ${column}), count: ${count}`);
    return true;
  }
  
  // Vertical check - count consecutive pieces up and down
  count = 1;
  for (let r = row - 1; r >= 0 && board[r][column] === player; r--) count++;
  for (let r = row + 1; r < BOARD_HEIGHT && board[r][column] === player; r++) count++;
  if (count >= WIN_LENGTH) {
    console.log(`Win detected: Vertical - Player ${player} at (${row}, ${column}), count: ${count}`);
    return true;
  }
  
  // Diagonal (top-left to bottom-right)
  count = 1;
  for (let r = row - 1, c = column - 1; r >= 0 && c >= 0 && board[r][c] === player; r--, c--) count++;
  for (let r = row + 1, c = column + 1; r < BOARD_HEIGHT && c < BOARD_WIDTH && board[r][c] === player; r++, c++) count++;
  if (count >= WIN_LENGTH) {
    console.log(`Win detected: Diagonal (TL-BR) - Player ${player} at (${row}, ${column}), count: ${count}`);
    return true;
  }
  
  // Diagonal (top-right to bottom-left)
  count = 1;
  for (let r = row - 1, c = column + 1; r >= 0 && c < BOARD_WIDTH && board[r][c] === player; r--, c++) count++;
  for (let r = row + 1, c = column - 1; r < BOARD_HEIGHT && c >= 0 && board[r][c] === player; r++, c--) count++;
  if (count >= WIN_LENGTH) {
    console.log(`Win detected: Diagonal (TR-BL) - Player ${player} at (${row}, ${column}), count: ${count}`);
    return true;
  }
  
  return false;
}

/**
 * Checks if the board is full (draw)
 */
export function isBoardFull(board: number[][]): boolean {
  for (let r = 0; r < BOARD_HEIGHT; r++) {
    for (let c = 0; c < BOARD_WIDTH; c++) {
      if (board[r][c] === 0) return false;
    }
  }
  return true;
}

/**
 * Creates a deep copy of the board
 */
export function cloneBoard(board: number[][]): number[][] {
  return board.map(row => [...row]);
}



