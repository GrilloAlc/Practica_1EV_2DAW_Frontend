import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import './Navbar.css';
import Logo from './Logo';
import { useAuth } from '../context/useAuth';

// Menú de arriba de todas las páginas públicas (lo pinta PublicLayout en App.tsx).
// Enseña Comprar, Alquilar, Todas y Nosotros, y a la derecha lo de cada rol y el usuario con sesión (useAuth)
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [searchParams] = useSearchParams();

  // Primero se sale a la portada y después se cierra la sesión: si se hiciera al revés, la página privada
  // en la que se estaba pediría volver a entrar. flushSync hace que el cambio de página se aplique ya
  function handleLogout() {
    navigate('/', { replace: true, flushSync: true });
    logout();
  }

  // Comprar y Alquilar son el mismo listado con distinto filtro: se marca el que está activo
  const inListing = pathname === '/propiedades';
  const status = searchParams.get('status');
  // Las consultas son de los clientes (los visitantes entran primero como clientes)
  const isCustomer = !user || user.role === 'CLIENTE';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <Logo />
        </Link>
        <nav className="navbar-links" aria-label="Principal">
          <Link
            to="/propiedades?status=En+venta"
            className={inListing && status === 'En venta' ? 'active' : ''}
            aria-current={inListing && status === 'En venta' ? 'page' : undefined}
          >
            Comprar
          </Link>
          <Link
            to="/propiedades?status=Disponible+para+alquilar"
            className={inListing && status === 'Disponible para alquilar' ? 'active' : ''}
            aria-current={inListing && status === 'Disponible para alquilar' ? 'page' : undefined}
          >
            Alquilar
          </Link>
          <Link
            to="/propiedades"
            className={inListing && !status ? 'active' : ''}
            aria-current={inListing && !status ? 'page' : undefined}
          >
            Todas
          </Link>
          <NavLink to="/sobre-nosotros">Nosotros</NavLink>
        </nav>

        <div className="navbar-user">
          {isCustomer && <NavLink to="/mis-tickets" className="navbar-secondary">Mis consultas</NavLink>}
          {user?.role === 'AGENTE' && <NavLink to="/agente/tickets" className="navbar-secondary">Tickets asignados</NavLink>}
          {user?.role === 'ADMIN' && <NavLink to="/admin" className="navbar-secondary">Administración</NavLink>}
          {user ? (
            <>
              <Link to="/perfil" className="navbar-profile" title="Mi perfil">
                <span className="navbar-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
                <span className="navbar-name">{user.name}</span>
              </Link>
              <button className="link-button navbar-logout" onClick={handleLogout}>Salir</button>
            </>
          ) : (
            <Link to="/acceso" state={{ from: pathname + search }} className="btn navbar-access">Entrar</Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
