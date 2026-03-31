import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

function Activities({ currentUser }) {
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    user: '',
    activity_type: 'running',
    duration: '',
    score: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const activityTypes = ['running', 'walking', 'cycling', 'swimming', 'strength_training', 'yoga', 'other'];

  const fetchData = async () => {
    try {
      const [activitiesRes, usersRes] = await Promise.all([
        fetch(`${API_BASE}/api/activities/`),
        fetch(`${API_BASE}/api/users/`),
      ]);
      const [activitiesData, usersData] = await Promise.all([
        activitiesRes.json(),
        usersRes.json(),
      ]);
      setActivities(activitiesData);
      setUsers(usersData);
      // Set default user to current user
      const me = usersData.find(u => u.username === currentUser.username);
      if (me) setForm(prev => ({ ...prev, user: me.id }));
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/activities/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setMessage('Activity logged successfully!');
        setShowForm(false);
        setForm({ user: form.user, activity_type: 'running', duration: '', score: '', date: new Date().toISOString().split('T')[0], description: '' });
        fetchData();
      } else {
        setMessage('Error logging activity.');
      }
    } catch (err) {
      setMessage('Error connecting to server.');
    } finally {
      setSubmitting(false);
    }
  };

  const getActivityIcon = (type) => {
    const icons = {
      running: '🏃', walking: '🚶', cycling: '🚴', swimming: '🏊',
      strength_training: '💪', yoga: '🧘', other: '⚡',
    };
    return icons[type] || '⚡';
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-dark" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Activity Tracker</h2>
        <button className="btn btn-dark" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Log Activity'}
        </button>
      </div>

      {message && (
        <div className="alert alert-success alert-dismissible" role="alert">
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
        </div>
      )}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-dark text-white">
            <h5 className="mb-0">Log New Activity</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {currentUser.role === 'trainer' && (
                  <div className="col-md-6">
                    <label className="form-label">Athlete</label>
                    <select className="form-select" value={form.user} onChange={e => setForm({ ...form, user: e.target.value })} required>
                      <option value="">Select athlete</option>
                      {users.filter(u => u.role === 'student').map(u => (
                        <option key={u.id} value={u.id}>{u.username}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="col-md-6">
                  <label className="form-label">Activity Type</label>
                  <select className="form-select" value={form.activity_type} onChange={e => setForm({ ...form, activity_type: e.target.value })}>
                    {activityTypes.map(t => (
                      <option key={t} value={t}>{t.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Duration (minutes)</label>
                  <input type="number" className="form-control" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required min="1" />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Score Points</label>
                  <input type="number" className="form-control" value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} required min="0" />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-control" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows="2" placeholder="Activity details..."></textarea>
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-dark" disabled={submitting}>
                    {submitting ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : 'Save Activity'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">All Activities ({activities.length})</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Athlete</th>
                <th>Activity</th>
                <th>Duration</th>
                <th>Score</th>
                <th>Date</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {activities.length === 0 ? (
                <tr><td colSpan="6" className="text-center text-muted py-4">No activities logged yet</td></tr>
              ) : (
                activities.map(activity => (
                  <tr key={activity.id} className={activity.user_username === currentUser.username ? 'table-warning' : ''}>
                    <td><strong>{activity.user_username}</strong></td>
                    <td>{getActivityIcon(activity.activity_type)} {activity.activity_type.replace('_', ' ')}</td>
                    <td>{activity.duration} min</td>
                    <td><span className="badge bg-success">+{activity.score}</span></td>
                    <td>{activity.date}</td>
                    <td className="text-muted small">{activity.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Activities;
