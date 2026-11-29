import { lazy } from 'react';
import { createBrowserRouter, createRoutesFromElements, Outlet, Route, RouterProvider, ScrollRestoration } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import { PublicLayout } from './components/Layout';
import RequireAuth from './components/RequireAuth';
import Home from './pages/Home';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Auth from './pages/Auth';
import About from './pages/About';
import NotFound from './pages/NotFound';
import Legal from './pages/Legal';
import RouteError from './components/RouteError';

// Las páginas con sesión (cliente, agente y panel) se descargan solo cuando se abren:
// así la web pública carga menos JavaScript. Mientras llegan se ve <PageLoading /> (RequireAuth)
const Profile = lazy(() => import('./pages/Profile'));
const Tickets = lazy(() => import('./pages/Tickets'));
const NewTicket = lazy(() => import('./pages/NewTicket'));
const TicketDetail = lazy(() => import('./pages/TicketDetail'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));
const AdminProperties = lazy(() => import('./pages/admin/AdminProperties'));
const AdminPropertyForm = lazy(() => import('./pages/admin/AdminPropertyForm'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));

// <ScrollRestoration> guarda la primera página que se abre con la clave "default".
// Si se vuelve a abrir la web desde cero en la misma pestaña, recuperaría el scroll de la visita
// anterior y el inicio aparecería ya bajado. Al entrar de nuevo (no al recargar ni al volver) se borra.
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (navigation?.type === 'navigate') {
  const saved = JSON.parse(sessionStorage.getItem('react-router-scroll-positions') || '{}');
  delete saved.default;
  sessionStorage.setItem('react-router-scroll-positions', JSON.stringify(saved));
}

// Raíz de todas las rutas: la sesión y la posición del scroll
// (al ir a otra página se sube arriba; al volver atrás se recupera donde estabas)
function Root() {
  return (
    <AuthProvider>
      <ScrollRestoration />
      <Outlet />
    </AuthProvider>
  );
}

// Se usa createBrowserRouter (y no <BrowserRouter>) para poder controlar cuándo cambia de página
// (ver el final del archivo) y para recuperar el scroll con <ScrollRestoration>
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />} errorElement={<RouteError />}>
      <Route path="/acceso" element={<Auth />} />

      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/propiedades" element={<Properties />} />
        <Route path="/propiedades/:id" element={<PropertyDetail />} />
        <Route path="/sobre-nosotros" element={<About />} />
        <Route path="/aviso-legal" element={<Legal kind="aviso-legal" />} />
        <Route path="/privacidad" element={<Legal kind="privacidad" />} />
        <Route path="/cookies" element={<Legal kind="cookies" />} />
        <Route path="*" element={<NotFound />} />

        <Route element={<RequireAuth />}>
          <Route path="/perfil" element={<Profile />} />
        </Route>

        <Route element={<RequireAuth roles={['CLIENTE']} />}>
          <Route path="/mis-tickets" element={<Tickets title="Mis consultas" subtitle="Tus preguntas y visitas, con cada respuesta por escrito." />} />
          <Route path="/mis-tickets/nuevo" element={<NewTicket />} />
          <Route path="/mis-tickets/:id" element={<TicketDetail />} />
        </Route>

        <Route element={<RequireAuth roles={['AGENTE']} />}>
          <Route path="/agente/tickets" element={<Tickets title="Tickets asignados" subtitle="Solicitudes que tienes a tu cargo." />} />
          <Route path="/agente/tickets/:id" element={<TicketDetail />} />
        </Route>
      </Route>

      <Route element={<RequireAuth roles={['ADMIN']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/tickets" element={<Tickets title="Tickets" subtitle="Todas las consultas de los clientes." />} />
          <Route path="/admin/tickets/:id" element={<TicketDetail />} />
          <Route path="/admin/usuarios" element={<AdminUsers />} />
          <Route path="/admin/actividad" element={<AdminActivity />} />
          <Route path="/admin/propiedades" element={<AdminProperties />} />
          <Route path="/admin/propiedades/nueva" element={<AdminPropertyForm />} />
          <Route path="/admin/propiedades/:id/editar" element={<AdminPropertyForm />} />
        </Route>
      </Route>
    </Route>,
  ),
);

// Botón Atrás del navegador: React 19 pinta en el acto los cambios que ocurren dentro del evento
// "popstate" y así se salta la animación de la foto (<ViewTransition>). Si el cambio de página
// se avisa cuando el evento ya ha terminado (setTimeout), React lo trata como una transición
// normal y la foto vuelve volando a su anuncio, igual que al pulsar un enlace.
// El scroll no se pierde: lo recupera <ScrollRestoration> (Root, arriba).
const subscribe = router.subscribe;
router.subscribe = (listener) =>
  subscribe((state, opts) => {
    if (window.event?.type === 'popstate') {
      setTimeout(() => listener(state, opts));
    } else {
      listener(state, opts);
    }
  });

function App() {
  return <RouterProvider router={router} />;
}

export default App;
