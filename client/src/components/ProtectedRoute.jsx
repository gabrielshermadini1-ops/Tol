import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({
  token,
  user,
  requiredRole,
  redirectTo = '/login',
  redirectState,
  children,
}) {
  if (!token) {
    return <Navigate to={redirectTo} state={redirectState} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;
