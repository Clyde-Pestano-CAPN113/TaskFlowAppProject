import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Dashboard(){
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/api/projects')
      .then(r => setProjects(r.data))
      .catch(()=>{});
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Your Projects</h2>

      {projects.length === 0 && (
        <div className="alert alert-info">You have no projects yet.</div>
      )}

      <div className="row">
        {projects.map(p => (
          <div key={p._id} className="col-md-4">
            <div className="card shadow-sm mb-3 p-3">
              <h5>{p.name}</h5>
              <p className="text-muted">{p.description}</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate(`/projects/${p._id}`)}
              >
                Open Project
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
