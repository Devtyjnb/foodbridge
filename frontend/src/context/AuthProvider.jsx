import { useEffect, useState } from 'react';
import { AuthContext } from './authContext.js';
import { fetchMe, loginUser, registerUser, logoutUser } from '../api/auth.js';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));

    const end = () => setUser(null);
    window.addEventListener('session-ended', end);
    return () => window.removeEventListener('session-ended', end);
  }, []);

  const login = async (data) => setUser(await loginUser(data));
  const register = async (data) => setUser(await registerUser(data));
  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}