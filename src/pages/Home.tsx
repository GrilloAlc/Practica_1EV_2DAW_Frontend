import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import '../components/Skeleton.css';
import { getProperties, getPropertiesPage } from '../api/properties';
import { useAuth } from '../context/useAuth';
import { formatNumber, formatPrice, isRentStatus } from '../utils/labels';
import { coverPhoto, photoSrc, photoSrcSet, propertyPhotos } from '../utils/photos';
import { PHONE, PHONE_HREF } from '../utils/company';
import HeroCarousel from '../components/HeroCarousel';
import SearchBar from '../components/SearchBar';
import type { Property } from '../types';

// Ciudades de "Dónde buscar". Cuántas casas tiene cada una lo dice el backend (total de la búsqueda por ciudad);
// las que no tienen ninguna no se enseñan
const PLACES = ['Madrid', 'Barcelona', 'Palma', 'Valencia', 'Sevilla', 'Marbella', 'Málaga', 'San Sebastián', 'Alcobendas', 'Bilbao', 'Ibiza', 'Sitges'];

// Casas ya cargadas: al volver al inicio se pintan al momento
let homeCache: { cover: Property[]; latest: Property[] } | null = null;
let placesCache: { city: string; total: number }[] | null = null;

// Las casas con galería completa (6 fotos o más) delante; el resto, después y en su orden
function withFullGalleryFirst(list: Property[]) {
  const full = list.filter((p) => propertyPhotos(p).length >= 6);
  const rest = list.filter((p) => propertyPhotos(p).length < 6);
  return [...full, ...rest];
}

function Home() {
  const { user } = useAuth();
  const [cover, setCover] = useState<Property[]>(homeCache?.cover || []);
  const [latest, setLatest] = useState<Property[]>(homeCache?.latest || []);
  const [loading, setLoading] = useState(!homeCache);
  const [loadFailed, setLoadFailed] = useState(false);
  const [places, setPlaces] = useState(placesCache);
  // El backend (Render, plan gratuito) se duerme y la primera petición puede tardar ~30 s:
  // si la carga pasa de 5 segundos se enseña un aviso en vez de un esqueleto que no avanza
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!(loading)) return;
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading]);
  // Escribir una consulta es cosa de clientes (los visitantes entran primero)
  const canAsk = !user || user.role === 'CLIENTE';

  useEffect(() => {
    async function load() {
      try {
        // En portada, las 5 casas en venta más caras; en "Recién llegadas", las 4 más nuevas que no estén en portada.
        // Primero las que tienen la galería completa (6 fotos o más, todas de la misma casa)
        const [expensive, newest] = await Promise.all([
          getProperties({ status: 'En venta', orderBy: 'price', orden: 'desc', limit: 50 }),
          getProperties({ orderBy: 'createdAt', orden: 'desc', limit: 50 }),
        ]);
        const coverHouses = withFullGalleryFirst(expensive).slice(0, 5);
        const coverIds = new Set(coverHouses.map((p) => p._id));
        const latestHouses = withFullGalleryFirst(newest.filter((p) => !coverIds.has(p._id))).slice(0, 4);
        homeCache = { cover: coverHouses, latest: latestHouses };
        setCover(homeCache.cover);
        setLatest(homeCache.latest);
        setLoadFailed(false);
      } catch {
        // Si el servidor falla no se dice que no hay casas: se avisa del error
        if (!homeCache) setLoadFailed(true);
      }
      setLoading(false);
    }
    load();
  }, []);

  // "Dónde buscar": el total de casas de cada ciudad (una petición pequeña por ciudad, limit=1)
  useEffect(() => {
    if (placesCache) return;
    let current = true;
    Promise.all(
      PLACES.map((city) =>
        getPropertiesPage({ city, limit: 1 }).then(
          (res) => ({ city, total: res.pagesData.total }),
          () => ({ city, total: 0 }),
        ),
      ),
    ).then((list) => {
      placesCache = list.filter((p) => p.total > 0).sort((a, b) => b.total - a.total);
      if (current) setPlaces(placesCache);
    });
    return () => {
      current = false;
    };
  }, []);

  return (
    <main className="home">
      <title>CataHome · Casas en venta y alquiler, elegidas con calma</title>
      {/* Primera pantalla: la frase, el buscador y la casa de portada caben juntos, sin bajar */}
      <div className="home-first">
      <section className="home-hero">
        <div className="home-hero-main">
          <h1 className="home-hero-title">
            <span>Elegir casa,</span>
            <span>sin prisa.</span>
          </h1>
          <p className="home-hero-lead">
            Se mira, se pregunta y se vuelve a mirar. Como un buen vino, una casa se elige con calma.
          </p>
        </div>

        <div className="home-hero-side">
          <SearchBar />
        </div>
      </section>

      {slow && (
        <p className="notice home-slow" role="status">
          Estamos preparando las casas. Solo será un momento.
        </p>
      )}
      {loading ? <div className="home-cover-skeleton skeleton" aria-hidden="true" /> : <HeroCarousel properties={cover} />}
      </div>

      {/* Dónde buscar: las ciudades como una carta, con su número real de casas */}
      {(places === null || places.length > 0) && (
        <section className="home-places" aria-labelledby="home-places-title" aria-busy={places === null}>
          <div className="home-places-head">
            <h2 id="home-places-title">Dónde buscar</h2>
            <p>Casas publicadas ahora, ciudad a ciudad.</p>
          </div>
          <ul className="home-places-list">
            {places === null
              ? PLACES.slice(0, 8).map((city) => (
                  <li key={city} aria-hidden="true">
                    <span className="home-places-row">
                      <span className="skeleton home-places-skeleton" />
                    </span>
                  </li>
                ))
              : places.map((p) => (
                  <li key={p.city}>
                    <Link to={'/propiedades?city=' + encodeURIComponent(p.city)} className="home-places-row">
                      <span className="home-places-name">{p.city}</span>
                      <span className="home-places-dots" aria-hidden="true" />
                      <span className="home-places-count">
                        {formatNumber(p.total)} {p.total === 1 ? 'casa' : 'casas'}
                      </span>
                    </Link>
                  </li>
                ))}
          </ul>
          <Link to="/propiedades" className="home-link home-places-all">Ver todas las ciudades</Link>
        </section>
      )}

      {/* Comprar y Alquilar ya están en el menú y en el buscador: aquí, hablar con una persona */}
      <section className="home-talk" aria-labelledby="home-talk-title">
        <div>
          <h2 id="home-talk-title">¿Prefieres hablarlo con alguien?</h2>
          <p>Te atiende una persona del equipo, por teléfono o por escrito.</p>
        </div>
        <div className="home-talk-actions">
          <a href={PHONE_HREF} className="btn btn-outline">Llamar al {PHONE}</a>
          {canAsk && <Link to="/mis-tickets/nuevo" className="home-link">Escribir una consulta</Link>}
        </div>
      </section>

      <section className="home-latest" aria-labelledby="home-latest-title">
        <div className="home-section-head">
          <h2 id="home-latest-title">Recién llegadas</h2>
          <Link to="/propiedades" className="home-link">Ver todas las casas</Link>
        </div>

        {!loading && loadFailed && (
          <p className="home-empty" role="alert">
            No hemos podido cargar las casas. Vuelve a intentarlo en un momento o llámanos al{' '}
            <a href={PHONE_HREF}>{PHONE}</a>.
          </p>
        )}
        {!loading && !loadFailed && latest.length === 0 && (
          <p className="home-empty">Ahora mismo no hay más casas publicadas. Vuelve a mirar en unos días.</p>
        )}

        {latest.map((p) => (
          <article key={p._id} className="home-story">
            <Link to={`/propiedades/${p._id}`} state={{ property: p }} className="home-story-photo" tabIndex={-1} aria-hidden="true">
                <img src={photoSrc(coverPhoto(p))} srcSet={photoSrcSet(coverPhoto(p))} alt="" width={1200} height={800} loading="lazy" sizes="(max-width: 900px) 100vw, 60vw" />
            </Link>
            <div className="home-story-text">
              <p className="home-story-place">{p.address.city}</p>
              <h3>
                <Link to={`/propiedades/${p._id}`} state={{ property: p }}>{p.title}</Link>
              </h3>
              <p className="home-story-price">{formatPrice(p)}</p>
              <dl className="home-story-facts">
                <div>
                  <dt>Tipo</dt>
                  <dd>{p.type}</dd>
                </div>
                {p.area ? (
                  <div>
                    <dt>Superficie</dt>
                    <dd>{formatNumber(p.area)} m²</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Operación</dt>
                  <dd>{isRentStatus(p.status) ? 'Alquiler' : 'Venta'}</dd>
                </div>
              </dl>
              <Link to={`/propiedades/${p._id}`} state={{ property: p }} className="home-link">Ver la casa</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="home-promise">
        <p>Precio a la vista. Metros reales. Y cuando preguntas, te responde una persona, por escrito.</p>
      </section>

      {canAsk && (
        <section className="home-owner">
          <h2>¿Vendes una casa que merece otra mirada?</h2>
          <p>Cuéntanos cómo es y la presentamos como se merece.</p>
          <Link to={'/mis-tickets/nuevo?asunto=' + encodeURIComponent('Quiero vender mi casa')} className="btn btn-acento">Contar mi casa</Link>
        </section>
      )}
    </main>
  );
}

export default Home;
