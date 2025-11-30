import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Tasks(){
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    load();
  }, []);

  async function load(){
    const p = await API.get('/api/projects');
    const t = await Promise.all(
      p.data.map(async proj => {
        const r = await API.get('/api/tasks/project/' + proj._id);
        const total = r.data.length;
        const done = r.data.filter(x => x.status === "completed").length;
        const percent = total ? Math.round((done / total) * 100) : 0;
        return { ...proj, percent };
      })
    );
    setProjects(t);
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Project Progress Overview</h2>

      <div className="row">
        {projects.map(p => (
          <div key={p._id} className="col-md-4">
            <div className="card text-center p-3 shadow mb-4">

              <h5 className="mb-3">{p.name}</h5>

              {/* Progress Ring */}
              <div className="position-relative mx-auto mb-3" style={{ width: 120, height: 120 }}>
                <svg width="120" height="120">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke="#e9ecef"
                    strokeWidth="10"
                    fill="none"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke="#0d6efd"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={314}
                    strokeDashoffset={314 - (314 * p.percent) / 100}
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <div
                  className="position-absolute top-50 start-50 translate-middle fw-bold"
                  style={{ fontSize: 22 }}
                >
                  {p.percent}%
                </div>
              </div>

              <button
                className="btn btn-outline-primary"
                onClick={() => navigate(`/projects/${p._id}`)}
              >
                View Project
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
