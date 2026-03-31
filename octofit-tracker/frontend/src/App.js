import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Activities from './components/Activities';
import Teams from './components/Teams';
import Leaderboard from './components/Leaderboard';
import Workouts from './components/Workouts';
import Navigation from './components/Navigation';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <Router>
      <div className="App">
        {currentUser && <Navigation currentUser={currentUser} onLogout={handleLogout} />}
        <Routes>
          <Route
            path="/login"
            element={currentUser ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/dashboard"
            element={currentUser ? <Dashboard currentUser={currentUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/activities"
            element={currentUser ? <Activities currentUser={currentUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/teams"
            element={currentUser ? <Teams currentUser={currentUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/leaderboard"
            element={currentUser ? <Leaderboard currentUser={currentUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/workouts"
            element={currentUser ? <Workouts currentUser={currentUser} /> : <Navigate to="/login" replace />}
          />
          <Route path="/" element={<Navigate to={currentUser ? "/dashboard" : "/login"} replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
