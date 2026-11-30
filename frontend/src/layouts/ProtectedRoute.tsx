import { Navigate, Outlet } from "react-router";
import { useCurrentUser } from "../features/auth/hooks/useCurrentUser";
import { SessionLoading } from "../features/auth/components/SessionLoading";

function ProtectedRoute() {
  const { isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return <SessionLoading />;
  }

  if (isError) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
