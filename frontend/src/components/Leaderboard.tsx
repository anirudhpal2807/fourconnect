import { useEffect, useState } from 'react';
import { LeaderboardEntry } from '../types/game';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`${API_URL}/leaderboard`);
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'white', textAlign: 'center' }}>Loading leaderboard...</div>;
  }

  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '10px',
        padding: '20px',
        marginTop: '20px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
      }}
    >
      <h2 style={{ marginBottom: '15px', color: '#333' }}>Leaderboard</h2>
      {leaderboard.length === 0 ? (
        <p style={{ color: '#666' }}>No games played yet</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '10px', textAlign: 'left' }}>Rank</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Username</th>
              <th style={{ padding: '10px', textAlign: 'right' }}>Wins</th>
              <th style={{ padding: '10px', textAlign: 'right' }}>Games</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry, index) => (
              <tr key={entry.username} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{index + 1}</td>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>{entry.username}</td>
                <td style={{ padding: '10px', textAlign: 'right' }}>{entry.wins}</td>
                <td style={{ padding: '10px', textAlign: 'right' }}>{entry.games_played}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}



