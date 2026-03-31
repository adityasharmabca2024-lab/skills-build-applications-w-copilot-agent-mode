import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

function Dashboard({ currentUser }) {
  const [activities, setActivities] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [teams, setTeams] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [activitiesRes, leaderboardRes, teamsRes, workoutsRes] = await Promise.all([
          fetch(`${API_BASE}/api/activities/`),
          fetch(`${API_BASE}/api/leaderboard/`),
          fetch(`${API_BASE}/api/teams/`),
          fetch(`${API_BASE}/api/workouts/`),
        ]);
        const [activitiesData, leaderboardData, teamsData, workoutsData] = await Promise.all([
          activitiesRes.json(),
          leaderboardRes.json(),
          teamsRes.json(),
          workoutsRes.json(),
        ]);
        setActivities(activitiesData.slice(0, 5));
        setLeaderboard(leaderboardData.slice(0, 5));
        setTeams(teamsData);
        setWorkouts(workoutsData.slice(0, 3));
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const myRank = leaderboard.find(l => l.user_username === currentUser.username);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Welcome Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="bg-dark text-white rounded p-4">
            <h2 className="mb-1">Welcome back, {currentUser.username}! 🏋️</h2>
            <p className="mb-0 opacity-75">
              Role: <span className="badge bg-light text-dark">{currentUser.role}</span>
              {currentUser.fitness_level && (
                <> &nbsp; Level: <span className="badge bg-warning text-dark">{currentUser.fitness_level}</span></>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4 g-3">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center">
            <div className="card-body">
              <h1 className="display-4 fw-bold text-dark">{activities.length}</h1>
              <p className="text-muted mb-0">Total Activities</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center">
            <div className="card-body">
              <h1 className="display-4 fw-bold text-warning">{myRank ? myRank.rank : 'N/A'}</h1>
              <p className="text-muted mb-0">Your Rank</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center">
            <div className="card-body">
              <h1 className="display-4 fw-bold text-success">{myRank ? myRank.score : 0}</h1>
              <p className="text-muted mb-0">Your Score</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center">
            <div className="card-body">
              <h1 className="display-4 fw-bold text-info">{teams.length}</h1>
              <p className="text-muted mb-0">Active Teams</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Recent Activities */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Recent Activities</h5>
              <Link to="/activities" className="btn btn-sm btn-outline-light">View All</Link>
            </div>
            <div className="card-body p-0">
              {activities.length === 0 ? (
                <p className="text-muted text-center p-4">No activities yet</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {activities.map(activity => (
                    <li key={activity.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{activity.user_username}</strong>
                        <small className="text-muted d-block">{activity.activity_type} • {activity.duration} min</small>
                      </div>
                      <span className="badge bg-success rounded-pill">+{activity.score} pts</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Top Leaderboard */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">🏆 Top Athletes</h5>
              <Link to="/leaderboard" className="btn btn-sm btn-outline-light">Full Board</Link>
            </div>
            <div className="card-body p-0">
              <ul className="list-group list-group-flush">
                {leaderboard.map((entry, index) => (
                  <li key={entry.id} className={`list-group-item d-flex justify-content-between align-items-center ${entry.user_username === currentUser.username ? 'bg-warning bg-opacity-25' : ''}`}>
                    <div className="d-flex align-items-center">
                      <span className={`badge me-2 ${index === 0 ? 'bg-warning text-dark' : index === 1 ? 'bg-secondary' : index === 2 ? 'bg-danger' : 'bg-light text-dark'}`}>
                        #{entry.rank}
                      </span>
                      <strong>{entry.user_username}</strong>
                    </div>
                    <span className="badge bg-dark rounded-pill">{entry.score} pts</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Recommended Workouts */}
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">💪 Recommended Workouts</h5>
              <Link to="/workouts" className="btn btn-sm btn-outline-light">All Workouts</Link>
            </div>
            <div className="card-body">
              <div className="row g-3">
                {workouts.map(workout => (
                  <div key={workout.id} className="col-md-4">
                    <div className="card border shadow-sm h-100">
                      <div className="card-body">
                        <h6 className="card-title fw-bold">{workout.name}</h6>
                        <p className="card-text text-muted small">{workout.description}</p>
                        <div className="d-flex justify-content-between">
                          <span className={`badge ${workout.difficulty === 'beginner' ? 'bg-success' : workout.difficulty === 'intermediate' ? 'bg-warning text-dark' : 'bg-danger'}`}>
                            {workout.difficulty}
                          </span>
                          <span className="text-muted small">{workout.duration} min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
