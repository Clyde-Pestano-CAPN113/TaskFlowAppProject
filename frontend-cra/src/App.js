import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Tasks from './pages/Tasks';
import AcceptInvite from './pages/AcceptInvite';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';

function Nav(){
  const { user, logout } = useAuth();
  return (
    <nav className="nav">
      <Link to="/">Dashboard</Link>
      <Link to="/projects">Projects</Link>
      <Link to="/tasks">Tasks</Link>
      {!user ? (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      ) : (
        <button onClick={logout}>Logout</button>
      )}
    </nav>
  );
}

export default function App(){
  return (
    <AuthProvider>
      <Nav />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/" element={<PrivateRoute><Dashboard/></PrivateRoute>} />
          <Route path="/projects" element={<PrivateRoute><Projects/></PrivateRoute>} />
          <Route path="/projects/:id" element={<PrivateRoute><ProjectDetail/></PrivateRoute>} />
          <Route path="/tasks" element={<PrivateRoute><Tasks/></PrivateRoute>} />
          <Route path="/accept-invite" element={<AcceptInvite/>} />
        </Routes>
      </main>
    </AuthProvider>
  )
}
