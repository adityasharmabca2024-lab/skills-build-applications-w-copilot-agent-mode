import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

function Teams({ currentUser }) {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', member_ids: [] });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [teamsRes, usersRes] = await Promise.all([
        fetch(`${API_BASE}/api/teams/`),
        fetch(`${API_BASE}/api/users/`),
      ]);
      const [teamsData, usersData] = await Promise.all([
        teamsRes.json(),
        usersRes.json(),
      ]);
      setTeams(teamsData);
      setUsers(usersData.filter(u => u.role === 'student'));
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMemberToggle = (userId) => {
    setForm(prev => ({
      ...prev,
      member_ids: prev.member_ids.includes(userId)
        ? prev.member_ids.filter(id => id !== userId)
        : [...prev.member_ids, userId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/teams/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setMessage('Team created successfully!');
        setShowForm(false);
        setForm({ name: '', description: '', member_ids: [] });
        fetchData();
      } else {
        const errorData = await response.json();
        setMessage('Error creating team: ' + JSON.stringify(errorData));
      }
    } catch (err) {
      setMessage('Error connecting to server.');
    } finally {
      setSubmitting(false);
    }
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
        <h2 className="fw-bold">Team Management</h2>
        {currentUser.role === 'trainer' && (
          <button className="btn btn-dark" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Create Team'}
          </button>
        )}
      </div>

      {message && (
        <div className={`alert alert-${message.includes('Error') ? 'danger' : 'success'} alert-dismissible`}>
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
        </div>
      )}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-dark text-white">
            <h5 className="mb-0">Create New Team</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Team Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                    placeholder="e.g., Team Alpha"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Team description..."
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Select Members</label>
                  <div className="row g-2">
                    {users.map(user => (
                      <div key={user.id} className="col-md-3">
                        <div
                          className={`card cursor-pointer border-2 ${form.member_ids.includes(user.id) ? 'border-dark bg-dark text-white' : 'border-light'}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleMemberToggle(user.id)}
                        >
                          <div className="card-body py-2 px-3 d-flex align-items-center">
                            <input
                              type="checkbox"
                              className="form-check-input me-2"
                              checked={form.member_ids.includes(user.id)}
                              readOnly
                            />
                            <span className="small fw-semibold">{user.username}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-dark" disabled={submitting}>
                    {submitting ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating...</> : 'Create Team'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="row g-4">
        {teams.length === 0 ? (
          <div className="col-12 text-center text-muted py-5">
            <h5>No teams yet</h5>
            <p>Create your first team to get started!</p>
          </div>
        ) : (
          teams.map(team => (
            <div key={team.id} className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-dark text-white">
                  <h5 className="mb-0">🏅 {team.name}</h5>
                </div>
                <div className="card-body">
                  <p className="text-muted">{team.description}</p>
                  <h6 className="fw-semibold">Members ({team.members ? team.members.length : 0})</h6>
                  {team.members && team.members.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {team.members.map(member => (
                        <span
                          key={member.id}
                          className={`badge rounded-pill px-3 py-2 ${member.username === currentUser.username ? 'bg-warning text-dark' : 'bg-dark'}`}
                        >
                          {member.username}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted small">No members yet</p>
                  )}
                </div>
                <div className="card-footer bg-transparent text-muted small">
                  Created: {new Date(team.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Teams;
