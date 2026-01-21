import { GameEvent } from '../types/events';

export class AnalyticsMetrics {
  private games: Map<string, { startedAt: Date; moves: number; players: string[] }> = new Map();
  private gameDurations: number[] = [];
  private winners: Map<string, number> = new Map();
  private gamesPerHour: Map<string, number> = new Map();
  private userStats: Map<string, { games: number; wins: number; moves: number }> = new Map();
  private disconnects: number = 0;
  private reconnects: number = 0;

  processEvent(event: GameEvent): void {
    switch (event.type) {
      case 'GAME_STARTED':
        this.handleGameStarted(event);
        break;
      case 'MOVE_PLAYED':
        this.handleMovePlayed(event);
        break;
      case 'GAME_FINISHED':
        this.handleGameFinished(event);
        break;
      case 'PLAYER_DISCONNECTED':
        this.handlePlayerDisconnected(event);
        break;
      case 'PLAYER_RECONNECTED':
        this.handlePlayerReconnected(event);
        break;
    }
  }

  private handleGameStarted(event: Extract<GameEvent, { type: 'GAME_STARTED' }>): void {
    this.games.set(event.gameId, {
      startedAt: new Date(event.timestamp),
      moves: 0,
      players: [event.player1, event.player2],
    });

    // Track games per hour
    const hour = new Date(event.timestamp).toISOString().slice(0, 13) + ':00:00';
    this.gamesPerHour.set(hour, (this.gamesPerHour.get(hour) || 0) + 1);

    // Update user stats
    this.updateUserStats(event.player1, false, 0);
    if (!event.isBot) {
      this.updateUserStats(event.player2, false, 0);
    }

    console.log(`[GAME_STARTED] Game ${event.gameId}: ${event.player1} vs ${event.player2}${event.isBot ? ' (Bot)' : ''}`);
  }

  private handleMovePlayed(event: Extract<GameEvent, { type: 'MOVE_PLAYED' }>): void {
    const game = this.games.get(event.gameId);
    if (game) {
      game.moves++;
    }

    // Update user stats
    this.updateUserStats(event.player, false, 1);

    console.log(`[MOVE_PLAYED] Game ${event.gameId}: ${event.player} played cell (${event.row},${event.col}) (move #${event.moveNumber})`);
  }

  private handleGameFinished(event: Extract<GameEvent, { type: 'GAME_FINISHED' }>): void {
    const game = this.games.get(event.gameId);
    if (game) {
      this.gameDurations.push(event.duration);
      
      if (event.winner) {
        this.winners.set(event.winner, (this.winners.get(event.winner) || 0) + 1);
        this.updateUserStats(event.winner, true, 0);
      }

      // Update both players' game count
      game.players.forEach(player => {
        if (!player.includes('Bot')) {
          const stats = this.userStats.get(player) || { games: 0, wins: 0, moves: 0 };
          stats.games++;
          this.userStats.set(player, stats);
        }
      });

      this.games.delete(event.gameId);
    }

    console.log(`[GAME_FINISHED] Game ${event.gameId}: Winner: ${event.winner || 'Draw'}, Duration: ${event.duration}s, Moves: ${event.movesCount}`);
    this.printMetrics();
  }

  private handlePlayerDisconnected(event: Extract<GameEvent, { type: 'PLAYER_DISCONNECTED' }>): void {
    this.disconnects++;
    console.log(`[PLAYER_DISCONNECTED] Game ${event.gameId}: ${event.player} disconnected`);
  }

  private handlePlayerReconnected(event: Extract<GameEvent, { type: 'PLAYER_RECONNECTED' }>): void {
    this.reconnects++;
    console.log(`[PLAYER_RECONNECTED] Game ${event.gameId}: ${event.player} reconnected`);
  }

  private updateUserStats(username: string, won: boolean, moves: number): void {
    if (username.includes('Bot')) return;

    const stats = this.userStats.get(username) || { games: 0, wins: 0, moves: 0 };
    if (won) stats.wins++;
    if (moves > 0) stats.moves += moves;
    this.userStats.set(username, stats);
  }

  private printMetrics(): void {
    console.log('\n========== ANALYTICS METRICS ==========');
    
    // Average game duration
    if (this.gameDurations.length > 0) {
      const avgDuration = this.gameDurations.reduce((a, b) => a + b, 0) / this.gameDurations.length;
      console.log(`Average Game Duration: ${avgDuration.toFixed(2)} seconds`);
    }

    // Most frequent winners
    if (this.winners.size > 0) {
      console.log('\nTop Winners:');
      const sortedWinners = Array.from(this.winners.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      sortedWinners.forEach(([player, wins]) => {
        console.log(`  ${player}: ${wins} wins`);
      });
    }

    // Games per hour (last 24 hours)
    if (this.gamesPerHour.size > 0) {
      console.log('\nGames Per Hour (Recent):');
      const sortedHours = Array.from(this.gamesPerHour.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .slice(0, 10);
      sortedHours.forEach(([hour, count]) => {
        console.log(`  ${hour}: ${count} games`);
      });
    }

    // User statistics
    if (this.userStats.size > 0) {
      console.log('\nUser Statistics (Top 5 by wins):');
      const sortedUsers = Array.from(this.userStats.entries())
        .sort((a, b) => b[1].wins - a[1].wins)
        .slice(0, 5);
      sortedUsers.forEach(([username, stats]) => {
        console.log(`  ${username}: ${stats.wins} wins, ${stats.games} games, ${stats.moves} moves`);
      });
    }

    // Disconnect/Reconnect stats
    console.log(`\nDisconnects: ${this.disconnects}, Reconnects: ${this.reconnects}`);
    console.log('========================================\n');
  }

  // Get current metrics (for API if needed)
  getMetrics() {
    const avgDuration = this.gameDurations.length > 0
      ? this.gameDurations.reduce((a, b) => a + b, 0) / this.gameDurations.length
      : 0;

    return {
      averageGameDuration: avgDuration,
      totalGames: this.gameDurations.length,
      topWinners: Array.from(this.winners.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
      gamesPerHour: Object.fromEntries(this.gamesPerHour),
      userStats: Object.fromEntries(this.userStats),
      disconnects: this.disconnects,
      reconnects: this.reconnects,
    };
  }
}



