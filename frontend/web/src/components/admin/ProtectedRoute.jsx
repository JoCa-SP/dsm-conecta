import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

function ProtectedRoute() {
  return <Outlet />;
}

export default ProtectedRoute;
