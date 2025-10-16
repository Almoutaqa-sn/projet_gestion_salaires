import { JSX } from "react";
import { Navigate } from "react-router-dom";

interface PrivateRouteProps {
  children: JSX.Element;
  role?: string;
}

export default function PrivateRoute({ children, role }: PrivateRouteProps) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) return <Navigate to="/login" />;

  // Allow SUPER_ADMIN to access ADMIN routes
  if (role && user.role !== role && !(user.role === 'SUPER_ADMIN' && role === 'ADMIN')) {
    return <Navigate to="/login" />;
  }

  return children;
}
