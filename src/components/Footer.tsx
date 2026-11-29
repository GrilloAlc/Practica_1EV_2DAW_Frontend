import { Link } from 'react-router-dom';
import './Footer.css';
import Logo from './Logo';
import { useAuth } from '../context/useAuth';
import { EMAIL, PHONE, PHONE_HREF } from '../utils/company';

// Pie de todas las páginas públicas (lo pinta PublicLayout en App.tsx): enlaces, contacto y textos legales
function Footer() {
  const { user } = useAuth();
  const isCustomer = !user || user.role === 'CLIENTE';

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo light />
          <p>Casas para catar despacio.</p>
        </div>
        <div>
          <h2 className="footer-title">Buscar</h2>
          <ul className="footer-list">
            <li><Link to="/propiedades?status=En+venta">Comprar</Link></li>
            <li><Link to="/propiedades?status=Disponible+para+alquilar">Alquilar</Link></li>
            <li><Link to="/propiedades">Todas las casas</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Ayuda</h2>
          <ul className="footer-list">
            <li><Link to="/sobre-nosotros">Nosotros y preguntas</Link></li>
            {isCustomer ? (
              <>
                <li><Link to="/mis-tickets">Mis consultas</Link></li>
                <li><Link to={'/mis-tickets/nuevo?asunto=' + encodeURIComponent('Quiero vender mi casa')}>Vender mi casa</Link></li>
              </>
            ) : user?.role === 'ADMIN' ? (
              <li><Link to="/admin">Administración</Link></li>
            ) : (
              <li><Link to="/agente/tickets">Tickets asignados</Link></li>
            )}
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Contacto</h2>
          <ul className="footer-list">
            <li><a href={PHONE_HREF}>{PHONE}</a></li>
            <li><a href={'mailto:' + EMAIL}>{EMAIL}</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} CataHome · Fotos de <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a> · Mapas de{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>
        </p>
        <nav className="footer-legal" aria-label="Textos legales">
          <Link to="/aviso-legal">Aviso legal</Link>
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/cookies">Cookies</Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
