import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function AcceptInvite(){
  const [params] = useSearchParams();
  const [msg, setMsg] = useState('Processing...');
  useEffect(() => {
    const token = params.get('token');
    if (!token) { setMsg('No token'); return; }
    async function accept(){
      try {
        const r = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000') + '/api/invites/accept?token=' + token);
        const text = await r.text();
        setMsg(text);
      } catch(e){
        setMsg('Error accepting invite');
      }
    }
    accept();
  }, [params]);
  return <div className="card"><h3>Invite</h3><div>{msg}</div></div>;
}
