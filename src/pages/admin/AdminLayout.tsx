import { Suspense } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import './Admin.css';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/useAuth';

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    navigate('/', { replace: true, flushSync: true });
    logout();
  }

  return (
    <div className="admin-layout">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <aside className="admin-sidebar">
        <Link to="/" className="admin-sidebar-logo">
          <Logo light />
        </Link>
        <p className="admin-sidebar-sub">Panel de administración</p>
        <nav className="admin-sidebar-links" aria-label="Administración">
          <p className="admin-sidebar-group">Atención</p>
          <NavLink to="/admin" end>Resumen</NavLink>
          <NavLink to="/admin/tickets">Tickets</NavLink>
          <NavLink to="/admin/actividad">Actividad</NavLink>
          <p className="admin-sidebar-group">Catálogo</p>
          <NavLink to="/admin/propiedades">Propiedades</NavLink>
          <p className="admin-sidebar-group">Cuentas</p>
          <NavLink to="/admin/usuarios">Usuarios</NavLink>
        </nav>
        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-sidebar-back">Ver la web</Link>
          {user && <Link to="/perfil" className="admin-sidebar-user">{user.name}</Link>}
          <button className="admin-sidebar-logout" onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </aside>

      <div className="admin-main" id="contenido" tabIndex={-1}>
        <Suspense fallback={<main className="page"><p className="loading">Cargando…</p></main>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}

export default AdminLayout;
