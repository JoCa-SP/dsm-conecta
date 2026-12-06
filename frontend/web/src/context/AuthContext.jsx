import { useState } from 'react';
import { login as apiLogin } from '../api/endpoints';
import { AuthContext } from './AuthStateContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = window.localStorage.getItem('access_token');
    const email = window.localStorage.getItem('admin_email');
    return token && email ? { email } : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await apiLogin(email, password);
      const { access_token } = response.data;
      window.localStorage.setItem('access_token', access_token);
      window.localStorage.setItem('admin_email', email);
      setUser({ email });
      return { success: true };
    } catch (error) {
      console.error('Erro no login:', error);
      return { success: false, error: error.response?.data?.detail || 'Erro ao fazer login' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    window.localStorage.removeItem('access_token');
    window.localStorage.removeItem('admin_email');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}