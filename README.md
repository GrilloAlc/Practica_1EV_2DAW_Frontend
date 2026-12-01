# CataHome · Frontend

Web de una inmobiliaria de casas en venta y alquiler, con zona de clientes y sistema de consultas
(tickets) atendidas por agentes. Es la parte cliente del proyecto trimestral de 2º DAW; la API está en
`Practica_1EV_2DAW_Backend` (Node + Express + MongoDB).

## URLs públicas

| Parte | URL |
|---|---|
| Web (frontend) | https://catahome.vercel.app |
| API (backend) | https://practica-1ev-2daw-backend.onrender.com/api |
| Documentación de la API (Swagger) | _URL de la API_ + `/api-docs` |

## Qué se puede hacer

- **Visitante:** ver el inicio (casas destacadas, ciudades con su número de casas y las recién
  llegadas), buscar casas por operación, tipo, ciudad y precio, ver la ficha de cada casa (galería de
  fotos a pantalla completa, datos, calculadora de hipoteca, mapa de la zona y casas parecidas), leer
  "Nosotros" y las preguntas frecuentes, y crear una cuenta (siempre de cliente).
- **Todos los usuarios:** editar su perfil y cambiar su contraseña.
- **Cliente:** abrir consultas sobre una casa o pedir una visita; ver sus consultas
  filtradas por estado; responder; pedir que se reabra una consulta resuelta o confirmar su cierre.
- **Agente:** ver las consultas que tiene asignadas, responder y cambiar su estado y prioridad.
- **Administrador:** ver todas las consultas y filtrarlas por estado, prioridad, cliente y agente;
  asignarlas y cerrarlas; ver el historial de cambios de estado; gestionar usuarios y roles; dar de
  alta, editar, desactivar y reactivar casas; ver el resumen con las métricas de consultas.

Los permisos los comprueba el backend. El frontend solo enseña a cada rol lo que puede usar y, si el
backend deniega algo (por ejemplo, un cliente que abre la consulta de otro cambiando la URL), muestra
un aviso claro de "No tienes acceso a esta consulta".

## Tecnologías

React 19, TypeScript, Vite y React Router. Las peticiones a la API se hacen con `fetch`
(`src/api/client.ts`) y hay una función por endpoint en `src/api/*.ts`.

## Requisitos

- Node.js 20.19 o superior y npm.
- Para usar el backend publicado: conexión a Internet. Para el proyecto entero en local: el backend
  (`Practica_1EV_2DAW_Backend`) y su base de datos (MongoDB local o la de Atlas).

En Windows, si PowerShell no deja ejecutar `npm` ("la ejecución de scripts está deshabilitada"), usa `npm.cmd`
en su lugar: hace exactamente lo mismo.

## Arranque en local

### Solo el frontend, con el backend publicado en Render

```bash
npm install
npm run dev
```

La web se abre en http://localhost:5173 y las peticiones a `/api` van a la API de Render. Esa API se duerme
si nadie la usa: la primera petición puede tardar unos 30 segundos.

### El proyecto entero en local (por ejemplo, en clase)

1. **Backend**, en la carpeta `Practica_1EV_2DAW_Backend`:
   - `npm install`
   - Un archivo `.env` con `PORT="3000"`, `JWT_SECRET` (cualquier texto largo) y `MONGO_URL_ATLAS` con la base
     de datos: la de Atlas (ya tiene las casas y los usuarios) o `mongodb://127.0.0.1:27017/RSA_DB` para un
     MongoDB instalado en el ordenador.
   - `node index.js`. Tiene que decir "App iniciada en puerto 3000" y "Base de datos conectada".
     La documentación de la API queda en http://localhost:3000/api-docs.
2. **Frontend**, en esta carpeta:
   ```bash
   npm install
   npm run dev:local
   ```
   La web se abre en http://localhost:5173 y las peticiones a `/api` van al backend de este ordenador
   (http://localhost:3000). No hace falta ningún `.env` en el frontend.
3. **Solo si la base de datos está vacía** (MongoDB local recién instalado):
   - Crea una cuenta desde la web (siempre se crea como cliente).
   - Hazla administradora en MongoDB:
     `mongosh RSA_DB --eval 'db.users.updateOne({ email: "tu@correo.com" }, { $set: { role: "ADMIN" } })'`
   - Sube las 500 casas con esa cuenta: `npm run subir-casas:local`

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run dev:local` | Como `npm run dev`, pero con el backend de este ordenador (http://localhost:3000). |
| `npm run build` | Comprueba los tipos y genera la web lista para publicar en `dist/`. |
| `npm run preview` | Sirve la versión de `dist/` para probarla. |
| `npm run lint` | Revisa el código con ESLint. |
| `npm run generar-casas` | Crea `scripts/casas.json` con 500 casas (ver "Casas de demostración"). |
| `npm run subir-casas` | Sube `scripts/casas.json` al backend de Render con la cuenta de un administrador. |
| `npm run subir-casas:local` | Lo mismo, al backend de este ordenador. |

## Casas de demostración

Para que la web tenga contenido hay 500 casas listas para subir:

```bash
npm run subir-casas -- --prueba   # comprueba el archivo y dice qué subiría, sin entrar ni subir nada
npm run subir-casas               # pide el correo y la contraseña de un ADMIN y sube las que falten
```

- **Direcciones:** portales reales de OpenStreetMap (calle, número, código postal y coordenadas) en 52
  ciudades, buscados con [Photon](https://photon.komoot.io). Se guardan en `scripts/datos/direcciones.json`.
- **Fotos:** de 3 a 7 por casa, del mismo estilo (fachada o salón, cocina, dormitorio, baño…), de
  [Unsplash](https://unsplash.com/license). Se sirven desde `images.unsplash.com` al tamaño que pide cada
  pantalla. La lista con el autor de cada foto está en `scripts/datos/fotos.json`.
- **Precios y textos:** precio del metro cuadrado de cada zona y frases escritas a mano que se combinan.
- Si se corta a medias, se puede volver a lanzar: no sube dos veces la misma dirección.

**Galería:** cada casa guarda la portada en `image` y todas sus fotos en `images` (la portada primero).
En `casas.json` van en un solo texto separadas por espacios, y el script las reparte en los dos campos al subirlas.

## Variables de entorno

No hace falta ninguna. La web llama siempre a `/api` en su propio dominio, y ese `/api` lo reenvían al
backend Vite (en local) y `vercel.json` (en Vercel). Así no hay problemas de CORS.

Solo si el backend local usa otro puerto o está en otro ordenador, crea un archivo `.env` en esta carpeta
(git lo ignora) con su dirección, por ejemplo `BACKEND_URL=http://192.168.1.20:3000`.

| Variable | Para qué sirve |
|---|---|
| `BACKEND_URL` | Opcional, solo en local. A qué backend reenvía Vite `/api`. Sin ella: Render con `npm run dev`, http://localhost:3000 con `npm run dev:local`. |

No hay claves ni contraseñas en el frontend: el token de sesión lo da el backend al iniciar sesión.

## Despliegue

La web está en Vercel, conectada al repositorio de GitHub: cada push a `main` se publica solo.
`vercel.json` lleva dos reglas:

1. `/api/...` se reenvía a `https://practica-1ev-2daw-backend.onrender.com/api/...`. Si la API cambia de
   dirección, se cambia aquí y en `vite.config.ts`.
2. Cualquier otra ruta (por ejemplo `/propiedades/123`) devuelve `index.html`, porque es una aplicación
   de una sola página.

## Usuarios de prueba

Todos los datos son ficticios.

Deben existir en la base de datos del backend desplegado. Todo lo que muestra la web se lee y se guarda en la API: no hay datos simulados en el frontend.

| Rol | Correo | Contraseña |
|---|---|---|
| Cliente | _pendiente_ | _pendiente_ |
| Agente | _pendiente_ | _pendiente_ |
| Administrador | _pendiente_ | _pendiente_ |

## Estructura

```
src/
  main.tsx      arranca React y pinta <App />
  App.tsx       las rutas de la web: qué página sale en cada dirección
  api/          las peticiones al backend: client.ts hace el fetch y hay una función por endpoint
  context/      la sesión del usuario (AuthProvider y useAuth)
  components/   piezas que se ven en pantalla y se usan dentro de las páginas
  pages/        una página por ruta; pages/admin es el panel de administración
  utils/        datos fijos y funciones de ayuda (textos, precios, ciudades, fotos)
```

### Cómo viajan los datos

1. Una **página** necesita datos (por ejemplo, Propiedades necesita las casas).
2. Llama a una función de **`api/`** (`getPropertiesPage` de `api/properties.ts`).
3. Esa función usa `api.get` de **`api/client.ts`**, que hace el `fetch` a `/api/properties` con el token si hay
   sesión.
4. El **backend** comprueba la petición (el token y el rol, en `middleware/tokenAuthorization.js`) y responde.
5. La página guarda la respuesta en un `useState` y se la pasa a sus **componentes** (cada casa a `PropertyCard`).

La sesión funciona igual en toda la web: `AuthProvider` (en `App.tsx`) guarda el usuario y cualquier componente
lo lee con `useAuth()`. `ProtectedRoute` lo usa para dejar pasar solo a quien tiene sesión y el rol adecuado.

### Componentes

| Componente | Qué es | Dónde se usa | De dónde salen sus datos |
|---|---|---|---|
| `Navbar` | Menú de arriba | Todas las páginas públicas (`PublicLayout` en `App.tsx`) | El usuario de `useAuth()` |
| `Footer` | Pie con enlaces, contacto y textos legales | Todas las páginas públicas | `useAuth()` y `utils/company.ts` |
| `Logo` | El logo de CataHome | `Navbar`, `Footer`, Acceso, panel y página de error | — |
| `ProtectedRoute` | Solo deja pasar con sesión y con el rol correcto | Rutas privadas en `App.tsx` | `useAuth()` |
| `SearchBar` | Buscador: Comprar o Alquilar, ciudad, tipo y precio | Inicio | No pide nada: abre Propiedades con los filtros |
| `HeroCarousel` | Fotos grandes de las casas de portada | Inicio | Las casas que pide el Inicio con `getProperties` |
| `PropertyCard` | Tarjeta de una casa en el listado | Propiedades | Cada casa de `getPropertiesPage` |
| `PropertyCardSmall` | Tarjeta pequeña de una casa | Ficha de la casa ("Otras casas en…") | Las casas de `getProperties` |
| `PropertyGallery` | Galería de fotos y vista a pantalla completa | Ficha de la casa | Las fotos de la casa de `getProperty` |
| `MortgageCalculator` | Calculadora de la cuota de la hipoteca | Ficha de la casa | El precio de la casa |
| `PropertyMap` | Mapa de la zona (teselas de OpenStreetMap) | Ficha de la casa | Las coordenadas de la dirección |
| `RangeSlider` | Barra de mínimo y máximo | Propiedades (precio y metros) | Los filtros de la dirección de la página |
| `AddressSearch` | Buscador de direcciones reales | Formulario de casas del panel | El servicio de mapas Photon |
| `ConfirmDialog` | Ventana "¿Seguro que…?" | Ficha del ticket, casas y usuarios del panel | La pregunta que guarda cada página |
| `Skeleton` | Cajas grises mientras se carga | Propiedades, ficha, tickets y panel | — |

### Páginas y la API que usan

| Página | Ruta | Funciones de `api/` | Endpoints del backend |
|---|---|---|---|
| Inicio (`Home`) | `/` | `getProperties`, `getPropertiesPage` | `GET /properties` |
| Propiedades | `/propiedades` | `getPropertiesPage` | `GET /properties` |
| Ficha de la casa (`PropertyDetail`) | `/propiedades/:id` | `getProperty`, `getProperties` | `GET /properties/:id`, `GET /properties` |
| Acceso (`Auth`) | `/acceso` | `login`, `register`, `getMe` (desde `AuthProvider`) | `POST /users/login`, `POST /users/register`, `GET /users/me` |
| Perfil | `/perfil` | `updateMe`, `changeMyPassword` | `PUT /users/me`, `PUT /users/me/password` |
| Lista de tickets (`Tickets`) | `/mis-tickets`, `/agente/tickets`, `/admin/tickets` | `getTicketsPage`, `getTicketOptions`, `getAllUsers`, `searchUsers` | `GET /tickets`, `GET /tickets/options`, `GET /users`, `GET /users/search` |
| Nueva consulta (`NewTicket`) | `/mis-tickets/nuevo` | `createTicket`, `getTicketOptions`, `getProperty` | `POST /tickets`, `GET /tickets/options`, `GET /properties/:id` |
| Ficha del ticket (`TicketDetail`) | `/…/tickets/:id` | `getTicket`, `addMessage`, `updateStatus`, `updatePriority`, `assignTicket`, `reopenTicket`, `denyReopen`, `getTicketOptions`, `getAllUsers` | `GET /tickets/:id`, `POST /ticket-messages`, `PUT /tickets/:id/status`, `/priority`, `/assign`, `POST /tickets/:id/reopen`, `PUT /tickets/:id/reopen-request/deny` |
| Resumen del panel (`AdminDashboard`) | `/admin` | `getDashboard`, `getTicketStats`, `getTicketsByAgent`, `getPropertyStats`, `getUserStats`, `getTicketsPage`, `getAllUsers` | `GET /stats/…`, `GET /tickets`, `GET /users` |
| Actividad (`AdminActivity`) | `/admin/actividad` | `getActivityPage` | `GET /ticket-history` |
| Casas del panel (`AdminProperties`) | `/admin/propiedades` | `getPropertiesPage`, `deactivateProperty`, `reactivateProperty`, `updatePropertyStatus` | `GET /properties`, `DELETE /properties/:id`, `PUT /properties/:id/reactivate`, `/status` |
| Formulario de casa (`AdminPropertyForm`) | `/admin/propiedades/nueva`, `/…/:id/editar` | `getProperty`, `createProperty`, `updateProperty` | `GET /properties/:id`, `POST /properties`, `PUT /properties/:id` |
| Usuarios (`AdminUsers`) | `/admin/usuarios` | `getUsersPage`, `getUser`, `createUser`, `updateUser`, `changeRole`, `setUserActive`, `setUserPassword` | `GET /users`, `GET /users/:id`, `POST /users`, `PUT /users/:id`, `/role`, `/activate`, `/deactivate`, `/password` |
| Nosotros, Aviso legal, Privacidad, Cookies, 404 | `/sobre-nosotros`, `/aviso-legal`… | — | — |

Los permisos los comprueba siempre el backend: el frontend solo esconde lo que cada rol no puede usar y, si el
backend responde 403 o 404, la página lo explica.

### `utils/`

- `labels.ts`: los textos de estados, prioridades, categorías y roles, y el formato de precios y fechas.
- `places.ts`: las ciudades y provincias del buscador y la búsqueda de direcciones del formulario de casas.
  La lista de ciudades se podrá quitar cuando el backend tenga `GET /properties/cities` (ver `CAMBIOS_BACKEND.md`).
- `photos.ts`: las fotos de una casa (`images`, o `image` si no hay lista) y cada foto al tamaño justo en Unsplash.
- `company.ts`: teléfono, correo y datos legales de la empresa.
- `redirect.ts`: a qué página se va después de iniciar sesión, según el rol.

## Marca

El logo es propio: una C de estilo Bodoni que abraza un tejado. Sobre fondo vino o negro se usa la versión clara. El símbolo solo sirve de favicon y de
icono; en el logotipo hace de primera letra de "CataHome". Los archivos están en `public/brand/`:

| Archivo | Uso |
|---|---|
| `catahome-simbolo.svg` | Símbolo en tinta y vino, para fondos claros |
| `catahome-simbolo-claro.svg` | Símbolo en blanco, para fondos oscuros |
| `catahome-simbolo-negro.svg` | Símbolo en una sola tinta negra (sellos, impresión en blanco y negro) |
| `catahome-icono-app.svg` | Símbolo en crema sobre vino, para icono de app o perfil de redes |
| `catahome-logo.svg` | Logotipo completo para fondos claros |
| `catahome-logo-claro.svg` | Logotipo completo para fondos oscuros |

En los archivos, el texto "ataHome" va convertido en trazos (Bodoni Moda 600, licencia OFL), así que se ven
igual en cualquier programa sin instalar la fuente. En la web, el logo es el componente `Logo`
(`src/components/Layout.tsx`) con el símbolo de `src/components/BrandSymbol.tsx`.

## Créditos

Todas las fotos son de [Unsplash](https://unsplash.com/license) (uso libre, también comercial) y se sirven
desde `images.unsplash.com`: la web no guarda ninguna foto. Las de las casas de demostración, con su autor,
están en `scripts/datos/fotos.json`; las de respaldo de cada tipo, en `src/utils/photos.ts`. Las sugerencias de direcciones
del formulario de casas vienen de [Photon](https://photon.komoot.io), el buscador de OpenStreetMap, y
el mapa de la ficha usa las teselas de [OpenStreetMap](https://www.openstreetmap.org/copyright).
