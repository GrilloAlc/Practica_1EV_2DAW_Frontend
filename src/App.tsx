import { lazy } from 'react';
import { createBrowserRouter, createRoutesFromElements, Outlet, Route, RouterProvider, ScrollRestoration } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Auth from './pages/Auth';
import About from './pages/About';
import NotFound from './pages/NotFound';
import Legal from './pages/Legal';
import ErrorPage from './pages/ErrorPage';

// Las páginas con sesión (cliente, agente y panel) se descargan solo cuando se abren:
// así la web pública carga menos JavaScript. Mientras llegan, ProtectedRoute enseña "Cargando…"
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

// Páginas públicas: menú arriba, la página que toque en <Outlet /> y el pie abajo
function PublicLayout() {
  return (
    <>
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Navbar />
      <div id="contenido" tabIndex={-1} className="skip-target">
        <Outlet />
      </div>
      <Footer />
    </>
  );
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

// Rutas de la web. Se usa createBrowserRouter (y no <BrowserRouter>) para poder recuperar el scroll
// con <ScrollRestoration>
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />} errorElement={<ErrorPage />}>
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

        <Route element={<ProtectedRoute />}>
          <Route path="/perfil" element={<Profile />} />
        </Route>

        <Route element={<ProtectedRoute roles={['CLIENTE']} />}>
          <Route path="/mis-tickets" element={<Tickets title="Mis consultas" subtitle="Tus preguntas y visitas, con cada respuesta por escrito." />} />
          <Route path="/mis-tickets/nuevo" element={<NewTicket />} />
          <Route path="/mis-tickets/:id" element={<TicketDetail />} />
        </Route>

        <Route element={<ProtectedRoute roles={['AGENTE']} />}>
          <Route path="/agente/tickets" element={<Tickets title="Tickets asignados" subtitle="Solicitudes que tienes a tu cargo." />} />
          <Route path="/agente/tickets/:id" element={<TicketDetail />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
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

function App() {
  return <RouterProvider router={router} />;
}

export default App;
