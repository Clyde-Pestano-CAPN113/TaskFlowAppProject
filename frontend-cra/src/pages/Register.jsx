import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Register(){
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();
  const { saveSession } = useAuth();

  async function submit(e){
    e.preventDefault();
    try {
      const res = await API.post('/api/auth/register', { username, email, password });
      saveSession(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setMsg(err?.response?.data?.message || JSON.stringify(err?.response?.data) || 'Error');
    }
  }

  return (
    <div className="card">
      <h2>Register</h2>
      <form onSubmit={submit}>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Register</button>
      </form>
      <div className="muted">{msg}</div>
    </div>
  );
}
