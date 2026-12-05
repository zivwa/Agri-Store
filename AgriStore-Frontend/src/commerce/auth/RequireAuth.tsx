import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
export default function RequireAuth({ admin = false }: { admin?: boolean }) {
  const { user, role, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return <div className="container auth-panel">Checking your session…</div>;
  if (!user)
    return (
      <Navigate
        to={admin ? "/admin/login" : "/login"}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  if (role === null)
    return (
      <div className="container auth-panel">
        Unable to verify your role with the backend. Check Firebase
        configuration and retry.
      </div>
    );
  if (admin && role !== "ADMIN")
    return (
      <section className="container auth-panel">
        <h1>Access denied</h1>
        <p>Your account does not have administrator access.</p>
        <Link to="/account">Return to your account</Link>
        <p>
          <Link to="/admin/login">Use another account</Link>
        </p>
      </section>
    );
  return <Outlet />;
}
