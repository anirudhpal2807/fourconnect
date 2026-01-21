import { BOARD_WIDTH, BOARD_HEIGHT } from '../types/game';
import { checkWin, cloneBoard } from '../game/gameLogic';

/**
 * Competitive bot AI for Connect Four
 * Strategy:
 * 1. Check if bot can win in 1 move → play it
 * 2. Check if opponent can win next move → block it
 * 3. Prefer center columns (3, 4, 2, 5, 1, 6, 0)
 * 4. Try to create 3-in-a-row setups
 */
export class BotAI {
  private botPlayer: number;
  private opponentPlayer: number;
  
  constructor(botPlayer: number, opponentPlayer: number) {
    this.botPlayer = botPlayer;
    this.opponentPlayer = opponentPlayer;
  }
  
  /**
   * Get the best move for the bot
   */
  getBestMove(board: number[][]): { row: number; col: number } {
    // 1. Check if bot can win in 1 move
    const winningMove = this.findWinningMove(board, this.botPlayer);
    if (winningMove !== null) {
      return winningMove;
    }
    
    // 2. Check if opponent can win next move → block it
    const blockingMove = this.findWinningMove(board, this.opponentPlayer);
    if (blockingMove !== null) {
      return blockingMove;
    }
    
    // 3. Try to create 3-in-a-row setups
    const setupMove = this.findSetupMove(board);
    if (setupMove !== null) {
      return setupMove;
    }
    
    // 4. Prefer center cells (closest to center)
    const centerRow = (BOARD_HEIGHT - 1) / 2;
    const centerCol = (BOARD_WIDTH - 1) / 2;
    const candidates: Array<{ row: number; col: number; score: number }> = [];
    for (let r = 0; r < BOARD_HEIGHT; r++) {
      for (let c = 0; c < BOARD_WIDTH; c++) {
        if (board[r][c] !== 0) continue;
        const dist = Math.abs(r - centerRow) + Math.abs(c - centerCol);
        candidates.push({ row: r, col: c, score: -dist });
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length > 0) return { row: candidates[0].row, col: candidates[0].col };

    // Should never reach here (board full)
    return { row: 0, col: 0 };
  }
  
  /**
   * Find a winning move for a given player
   */
  private findWinningMove(board: number[][], player: number): { row: number; col: number } | null {
    for (let r = 0; r < BOARD_HEIGHT; r++) {
      for (let c = 0; c < BOARD_WIDTH; c++) {
        if (board[r][c] !== 0) continue;
        const testBoard = cloneBoard(board);
        testBoard[r][c] = player;
        if (checkWin(testBoard, r, c, player)) {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }
  
  /**
   * Find a move that creates a 3-in-a-row setup
   */
  private findSetupMove(board: number[][]): { row: number; col: number } | null {
    const centerRow = (BOARD_HEIGHT - 1) / 2;
    const centerCol = (BOARD_WIDTH - 1) / 2;
    const candidates: Array<{ row: number; col: number; score: number }> = [];

    for (let r = 0; r < BOARD_HEIGHT; r++) {
      for (let c = 0; c < BOARD_WIDTH; c++) {
        if (board[r][c] !== 0) continue;
        const testBoard = cloneBoard(board);
        testBoard[r][c] = this.botPlayer;
        if (!this.createsThreat(testBoard, r, c, this.botPlayer)) continue;

        // Prefer threats closer to center
        const dist = Math.abs(r - centerRow) + Math.abs(c - centerCol);
        candidates.push({ row: r, col: c, score: 100 - dist });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length > 0) return { row: candidates[0].row, col: candidates[0].col };
    return null;
  }
  
  /**
   * Check if a move creates a threatening position (3 in a row)
   */
  private createsThreat(board: number[][], row: number, col: number, player: number): boolean {
    // Check horizontal threat
    let count = 1;
    for (let c = col - 1; c >= 0 && board[row][c] === player; c--) count++;
    for (let c = col + 1; c < BOARD_WIDTH && board[row][c] === player; c++) count++;
    if (count >= 3) return true;
    
    // Check vertical threat
    count = 1;
    for (let r = row - 1; r >= 0 && board[r][col] === player; r--) count++;
    for (let r = row + 1; r < BOARD_HEIGHT && board[r][col] === player; r++) count++;
    if (count >= 3) return true;
    
    // Check diagonal threats
    count = 1;
    for (let r = row - 1, c = col - 1; r >= 0 && c >= 0 && board[r][c] === player; r--, c--) count++;
    for (let r = row + 1, c = col + 1; r < BOARD_HEIGHT && c < BOARD_WIDTH && board[r][c] === player; r++, c++) count++;
    if (count >= 3) return true;
    
    count = 1;
    for (let r = row - 1, c = col + 1; r >= 0 && c < BOARD_WIDTH && board[r][c] === player; r--, c++) count++;
    for (let r = row + 1, c = col - 1; r < BOARD_HEIGHT && c >= 0 && board[r][c] === player; r++, c--) count++;
    if (count >= 3) return true;
    
    return false;
  }
}



