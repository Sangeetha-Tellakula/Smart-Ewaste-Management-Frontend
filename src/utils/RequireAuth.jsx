import { Navigate } from "react-router-dom";

export default function RequireAuth({ role, children }) {
  const token = localStorage.getItem("token");
  const storedRole = localStorage.getItem("role");

  if (!token) return <Navigate to="/" replace />;

  if (role && storedRole !== role) return <Navigate to="/" replace />;

  return children;
}
