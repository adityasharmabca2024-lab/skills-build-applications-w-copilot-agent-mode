import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

function Workouts({ currentUser }) {
  const [workouts, setWorkouts] = useState([]);
  const [suggestedWorkouts, setSuggestedWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    activity_type: 'running',
    difficulty: 'beginner',
    duration: '',
    target_fitness_level: 'beginner',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchWorkouts = async () => {
    try {
      const [workoutsRes, suggestedRes] = await Promise.all([
        fetch(`${API_BASE}/api/workouts/`),
        fetch(`${API_BASE}/api/workouts/suggest/?fitness_level=${currentUser.fitness_level || 'beginner'}`),
      ]);
      const [workoutsData, suggestedData] = await Promise.all([
        workoutsRes.json(),
        suggestedRes.json(),
      ]);
      setWorkouts(workoutsData);
      setSuggestedWorkouts(suggestedData);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchWorkouts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/workouts/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setMessage('Workout added successfully!');
        setShowForm(false);
        setForm({ name: '', description: '', activity_type: 'running', difficulty: 'beginner', duration: '', target_fitness_level: 'beginner' });
        fetchWorkouts();
      } else {
        setMessage('Error adding workout.');
      }
    } catch (err) {
      setMessage('Error connecting to server.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredWorkouts = filter === 'all' ? workouts : workouts.filter(w => w.difficulty === filter);

  const getDifficultyBadgeClass = (difficulty) => {
    if (difficulty === 'beginner') return 'bg-success';
    if (difficulty === 'intermediate') return 'bg-warning text-dark';
    return 'bg-danger';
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
        <h2 className="fw-bold">💪 Workouts</h2>
        {currentUser.role === 'trainer' && (
          <button className="btn btn-dark" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Workout'}
          </button>
        )}
      </div>

      {message && (
        <div className={`alert alert-${message.includes('Error') ? 'danger' : 'success'} alert-dismissible`}>
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
        </div>
      )}

      {/* Personalized Suggestions */}
      {suggestedWorkouts.length > 0 && (
        <div className="card border-0 shadow-sm mb-4" style={{ borderLeft: '4px solid #212529' }}>
          <div className="card-header bg-dark text-white">
            <h5 className="mb-0">🎯 Personalized for You ({currentUser.fitness_level || 'beginner'} level)</h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              {suggestedWorkouts.map(workout => (
                <div key={workout.id} className="col-md-4">
                  <div className="card border-warning h-100">
                    <div className="card-body">
                      <h6 className="fw-bold">{getActivityIcon(workout.activity_type)} {workout.name}</h6>
                      <p className="text-muted small">{workout.description}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className={`badge ${getDifficultyBadgeClass(workout.difficulty)}`}>{workout.difficulty}</span>
                        <span className="text-muted small">⏱ {workout.duration} min</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Workout Form (Trainer Only) */}
      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-dark text-white">
            <h5 className="mb-0">Add New Workout</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Workout Name</label>
                  <input type="text" className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Morning Cardio" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Activity Type</label>
                  <select className="form-select" value={form.activity_type} onChange={e => setForm({ ...form, activity_type: e.target.value })}>
                    {['running', 'walking', 'cycling', 'swimming', 'strength_training', 'yoga', 'other'].map(t => (
                      <option key={t} value={t}>{t.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows="2" required placeholder="Describe this workout..." />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Difficulty</label>
                  <select className="form-select" value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Duration (min)</label>
                  <input type="number" className="form-control" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required min="1" />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Target Fitness Level</label>
                  <select className="form-select" value={form.target_fitness_level} onChange={e => setForm({ ...form, target_fitness_level: e.target.value })}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-dark" disabled={submitting}>
                    {submitting ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : 'Add Workout'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="mb-3">
        <div className="btn-group">
          {['all', 'beginner', 'intermediate', 'advanced'].map(f => (
            <button
              key={f}
              className={`btn ${filter === f ? 'btn-dark' : 'btn-outline-dark'}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Workout Cards */}
      <div className="row g-4">
        {filteredWorkouts.length === 0 ? (
          <div className="col-12 text-center text-muted py-5">
            <h5>No workouts found</h5>
          </div>
        ) : (
          filteredWorkouts.map(workout => (
            <div key={workout.id} className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-dark text-white d-flex justify-content-between">
                  <span>{getActivityIcon(workout.activity_type)} {workout.activity_type.replace('_', ' ')}</span>
                  <span className={`badge ${getDifficultyBadgeClass(workout.difficulty)}`}>{workout.difficulty}</span>
                </div>
                <div className="card-body">
                  <h5 className="card-title fw-bold">{workout.name}</h5>
                  <p className="card-text text-muted">{workout.description}</p>
                </div>
                <div className="card-footer bg-transparent d-flex justify-content-between text-muted small">
                  <span>⏱ {workout.duration} minutes</span>
                  <span>🎯 {workout.target_fitness_level || workout.difficulty}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Workouts;
