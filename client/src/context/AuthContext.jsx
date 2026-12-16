
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const C = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('peoplefirst_token');

    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('peoplefirst_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);

    localStorage.setItem('peoplefirst_token', data.token);
    setUser(data.user);

    return data.user;
  };

  const signOut = () => {
    localStorage.removeItem('peoplefirst_token');
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    return data.user;
  };

  return (
    <C.Provider
      value={{
        user,
        loading,
        signIn,
        signOut,
        refreshUser
      }}
    >
      {children}
    </C.Provider>
  );
}

export const useAuth = () => useContext(C);
