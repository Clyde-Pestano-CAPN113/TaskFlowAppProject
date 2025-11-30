import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Link } from 'react-router-dom';

export default function Projects(){
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(()=>{ API.get('/api/projects').then(r=>setProjects(r.data)).catch(()=>{}); }, []);

  async function create(e){
    e.preventDefault();
    try {
      const r = await API.post('/api/projects', { name, description: desc });
      setProjects(prev=>[r.data, ...prev]);
      setName(''); setDesc('');
      setMsg('Created');
    } catch(err){
      setMsg('Error');
    }
  }

  return (
    <div>
      <h2>Projects</h2>
      <form onSubmit={create} className="card">
        <input placeholder="Project name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
        <button type="submit">Create</button>
      </form>
      <div>{msg}</div>
      <div>
        {projects.map(p=>(
          <div className="card" key={p._id}>
            <strong><Link to={'/projects/' + p._id}>{p.name}</Link></strong>
            <div>{p.description}</div>
            <InviteForm projectId={p._id} />
          </div>
        ))}
      </div>
    </div>
  );
}

function InviteForm({ projectId }){
  const [email, setEmail] = React.useState('');
  const [msg, setMsg] = React.useState('');
  async function send(e){
  e.preventDefault();
  if (!email) {
    setMsg("Email is required");
    return;
  }
  try {
    const r = await API.post('/api/invites/' + projectId, { email });
    setMsg('Invite sent (preview: ' + r.data.previewUrl + ')');
  } catch(err){
    setMsg('Error sending invite');
  }
}
  return (
    <form onSubmit={send} style={{ marginTop:8 }}>
      <input placeholder="Invite email" value={email} onChange={e=>setEmail(e.target.value)} />
      <button type="submit">Invite</button>
      <div className="muted">{msg}</div>
    </form>
  );
}
