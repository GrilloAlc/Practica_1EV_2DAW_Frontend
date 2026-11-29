import { useRouteError } from 'react-router-dom';
import './NotFound.css';
import Logo from '../components/Logo';
import { PHONE, PHONE_HREF } from '../utils/company';

// Página de error (errorElement en App.tsx): sale cuando algo falla al pintar una página, (en vez del mensaje técnico de React Router).
// Lo más habitual es tener abierta una versión antigua de la web tras publicar otra: recargar lo arregla
function ErrorPage() {
  // El detalle queda en la consola para quien tenga que arreglarlo
  console.error(useRouteError());

  return (
    <div className="route-error">
      <title>Algo no ha ido bien · CataHome</title>
      <a href="/" className="route-error-logo"><Logo /></a>
      <main className="page not-found">
        <div className="not-found-text">
          <h1 className="page-title">Algo no ha ido bien.</h1>
          <p className="page-subtitle">No hemos podido mostrar esta página. Recárgala; si sigue igual, vuelve al inicio.</p>
          <div className="not-found-actions">
            <button type="button" className="btn btn-acento" onClick={() => window.location.reload()}>Recargar la página</button>
            <a href="/" className="btn btn-outline">Volver al inicio</a>
          </div>
          <p className="not-found-phone">
            Si necesitas algo urgente, llámanos al <a href={PHONE_HREF}>{PHONE}</a>.
          </p>
        </div>
      </main>
    </div>
  );
}

export default ErrorPage;
