import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

function ProtectedRoute() {
  const { user } = useAuth();
  if (import.meta.env.DEV) return <Outlet />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
