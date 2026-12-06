import { useContext } from 'react';
import { AuthContext } from './AuthStateContext';

export function useAuth() {
  return useContext(AuthContext);
}
