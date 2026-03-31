import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logo from '../octofitapp-small.png';

function Navigation({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/dashboard">
          <img src={logo} alt="OctoFit" height="40" className="me-2" />
          OctoFit Tracker
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={isActive('/dashboard')} to="/dashboard">Dashboard</Link>
            </li>
            <li className="nav-item">
              <Link className={isActive('/activities')} to="/activities">Activities</Link>
            </li>
            <li className="nav-item">
              <Link className={isActive('/teams')} to="/teams">Teams</Link>
            </li>
            <li className="nav-item">
              <Link className={isActive('/leaderboard')} to="/leaderboard">Leaderboard</Link>
            </li>
            <li className="nav-item">
              <Link className={isActive('/workouts')} to="/workouts">Workouts</Link>
            </li>
          </ul>
          <div className="d-flex align-items-center">
            <span className="text-light me-3">
              <i className="bi bi-person-circle me-1"></i>
              {currentUser.username}
              <span className="badge bg-secondary ms-1">{currentUser.role}</span>
            </span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
