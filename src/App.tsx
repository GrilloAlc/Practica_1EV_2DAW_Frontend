import { lazy, Suspense } from 'react';
import { createBrowserRouter, createRoutesFromElements, Outlet, Route, RouterProvider, ScrollRestoration } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import ErrorPage from './pages/ErrorPage';

const Properties = lazy(() => import('./pages/Properties'));
const PropertyDetail = lazy(() => import('./pages/PropertyDetail'));
const Auth = lazy(() => import('./pages/Auth'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Legal = lazy(() => import('./pages/Legal'));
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

function PublicLayout() {
  return (
    <>
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Navbar />
      <div id="contenido" tabIndex={-1} className="skip-target">
        <Suspense fallback={<main className="page"><p className="loading">Cargando…</p></main>}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}

const firstLoad = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (firstLoad?.type === 'navigate') {
  const saved = JSON.parse(sessionStorage.getItem('react-router-scroll-positions') || '{}');
  delete saved.default;
  sessionStorage.setItem('react-router-scroll-positions', JSON.stringify(saved));
}

function Root() {
  return (
    <AuthProvider>
      <ScrollRestoration />
      <Outlet />
    </AuthProvider>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />} errorElement={<ErrorPage />}>
      <Route path="/acceso" element={<Suspense fallback={null}><Auth /></Suspense>} />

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
