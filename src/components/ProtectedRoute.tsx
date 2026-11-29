import { Suspense } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { homeForRole } from '../utils/redirect';

// Rutas privadas (en App.tsx): solo deja pasar si hay sesión (useAuth) y el rol está en "roles".
// Sin sesión manda a /acceso; con otro rol enseña un aviso. Las páginas de dentro se descargan al abrirlas
// (lazy en App.tsx): mientras llegan se ve "Cargando…"
function ProtectedRoute({ roles }: { roles?: string[] }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Guarda la página que pedía para volver a ella tras el login
    return <Navigate to="/acceso" state={{ from: location.pathname + location.search }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="page">
        <title>Sin acceso · CataHome</title>
        <div className="empty table-box">
          <strong>No tienes acceso a esta página</strong>
          Es una zona de otro tipo de cuenta. <Link to={homeForRole(user.role)}>Ir a tu zona</Link> o <Link to="/">volver al inicio</Link>.
        </div>
      </main>
    );
  }

  return (
    <Suspense fallback={<main className="page"><p className="loading">Cargando…</p></main>}>
      <Outlet />
    </Suspense>
  );
}

export default ProtectedRoute;
