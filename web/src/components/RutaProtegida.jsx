import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RutaProtegida({ roles, children }) {
  const { token, usuario } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (roles?.length && !roles.includes(usuario?.rol)) {
    return <main className="page"><h2>Sin permiso</h2><p>Tu usuario no tiene acceso a esta sección.</p></main>;
  }
  return children;
}
