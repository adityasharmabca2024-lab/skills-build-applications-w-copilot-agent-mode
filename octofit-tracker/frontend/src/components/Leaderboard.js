import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

function Leaderboard({ currentUser }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/leaderboard/`);
      const data = await response.json();
      setLeaderboard(data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRowClass = (entry) => {
    if (entry.user_username === currentUser.username) return 'table-warning fw-bold';
    if (entry.rank === 1) return 'table-warning';
    if (entry.rank === 2) return 'table-light';
    if (entry.rank === 3) return 'table-danger bg-opacity-10';
    return '';
  };

  const getScoreBarWidth = (score) => {
    if (leaderboard.length === 0) return 0;
    const maxScore = leaderboard[0]?.score || 1;
    return Math.round((score / maxScore) * 100);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-dark" role="status"></div>
      </div>
    );
  }

  const myEntry = leaderboard.find(l => l.user_username === currentUser.username);

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">🏆 Leaderboard</h2>

      {/* My Ranking Card */}
      {myEntry && (
        <div className="alert alert-dark d-flex justify-content-between align-items-center mb-4">
          <div>
            <strong>Your Ranking:</strong> {getMedalEmoji(myEntry.rank)} Rank #{myEntry.rank}
          </div>
          <div>
            <span className="badge bg-warning text-dark fs-6 px-3 py-2">{myEntry.score} points</span>
          </div>
        </div>
      )}

      {/* Podium for top 3 */}
      {leaderboard.length >= 3 && (
        <div className="row justify-content-center mb-5">
          {/* 2nd place */}
          <div className="col-md-3 text-center">
            <div className="card border-0 shadow-sm" style={{ marginTop: '30px' }}>
              <div className="card-body bg-secondary bg-opacity-10">
                <div className="fs-1">🥈</div>
                <h5 className="fw-bold">{leaderboard[1].user_username}</h5>
                <p className="text-muted mb-0">{leaderboard[1].score} pts</p>
              </div>
            </div>
          </div>
          {/* 1st place */}
          <div className="col-md-3 text-center">
            <div className="card border-0 shadow" style={{ background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' }}>
              <div className="card-body">
                <div className="fs-1">🥇</div>
                <h5 className="fw-bold">{leaderboard[0].user_username}</h5>
                <p className="text-dark mb-0 fw-bold">{leaderboard[0].score} pts</p>
              </div>
            </div>
          </div>
          {/* 3rd place */}
          <div className="col-md-3 text-center">
            <div className="card border-0 shadow-sm" style={{ marginTop: '50px' }}>
              <div className="card-body bg-danger bg-opacity-10">
                <div className="fs-1">🥉</div>
                <h5 className="fw-bold">{leaderboard[2].user_username}</h5>
                <p className="text-muted mb-0">{leaderboard[2].score} pts</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">Full Rankings</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Rank</th>
                <th>Athlete</th>
                <th>Score</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map(entry => (
                <tr key={entry.id} className={getRowClass(entry)}>
                  <td className="fw-bold fs-5">{getMedalEmoji(entry.rank)}</td>
                  <td>
                    <strong>{entry.user_username}</strong>
                    {entry.user_username === currentUser.username && (
                      <span className="badge bg-dark ms-2 small">You</span>
                    )}
                  </td>
                  <td>
                    <span className="badge bg-dark rounded-pill px-3 py-2">{entry.score} pts</span>
                  </td>
                  <td style={{ width: '40%' }}>
                    <div className="progress" style={{ height: '12px' }}>
                      <div
                        className={`progress-bar ${entry.rank === 1 ? 'bg-warning' : entry.rank === 2 ? 'bg-secondary' : entry.rank === 3 ? 'bg-danger' : 'bg-dark'}`}
                        style={{ width: `${getScoreBarWidth(entry.score)}%` }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;
