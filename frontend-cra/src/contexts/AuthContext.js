import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();
export function useAuth(){ return useContext(AuthContext); }

export function AuthProvider({ children }){
  const [user, setUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('tf_token');
    const userRaw = localStorage.getItem('tf_user');
    if (token && userRaw) setUser(JSON.parse(userRaw));
  }, []);

  function saveSession(token, userObj){
    localStorage.setItem('tf_token', token);
    localStorage.setItem('tf_user', JSON.stringify(userObj));
    setUser(userObj);
  }

  function logout(){
    localStorage.removeItem('tf_token');
    localStorage.removeItem('tf_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
