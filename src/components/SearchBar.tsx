import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import './SearchBar.css';
import { PROPERTY_TYPES, formatNumber } from '../utils/labels';
import { CITIES, correctCityName } from '../utils/places';

// Topes de precio: en venta, el precio total; en alquiler, lo que se paga al mes
const SALE_CAPS = [200000, 300000, 500000, 750000, 1000000, 2000000, 5000000];
const RENT_CAPS = [800, 1200, 1500, 2000, 3000, 5000];

const OPERATIONS = [
  { value: 'En venta', label: 'Comprar' },
  { value: 'Disponible para alquilar', label: 'Alquilar' },
];

// Buscador del inicio: Comprar o Alquilar, ciudad, tipo y precio máximo.
// No llama a la API: al pulsar "Buscar casas" abre el listado (/propiedades) con esos filtros en la dirección,
// y es la página Propiedades la que pide las casas al backend
function SearchBar() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('En venta');
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const isRent = status === 'Disponible para alquilar';

  function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('status', status);
    if (type) params.set('type', type);
    // "malaga" → "Málaga": el backend busca la ciudad tal cual está escrita
    const cityName = correctCityName(city);
    if (cityName) params.set('city', cityName);
    if (priceMax) params.set('priceMax', priceMax);
    navigate('/propiedades?' + params.toString());
  }

  return (
    <form className="home-search" onSubmit={handleSubmit} role="search" aria-label="Buscar casas">
      <div className="home-search-ops" role="radiogroup" aria-label="Operación">
        {OPERATIONS.map((op) => (
          <button
            key={op.value}
            type="button"
            role="radio"
            aria-checked={status === op.value}
            className={status === op.value ? 'is-active' : ''}
            onClick={() => {
              setStatus(op.value);
              setPriceMax('');
            }}
          >
            {op.label}
          </button>
        ))}
      </div>
      <label className="home-field">
        <span>Ciudad</span>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Barcelona, Madrid…" list="ciudades-buscador" autoComplete="off" />
        <datalist id="ciudades-buscador">
          {CITIES.map((c) => <option key={c} value={c} />)}
        </datalist>
      </label>
      <div className="home-search-row">
        <label className="home-field">
          <span>Tipo</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Cualquiera</option>
            {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="home-field">
          <span>{isRent ? 'Alquiler hasta' : 'Precio hasta'}</span>
          <select value={priceMax} onChange={(e) => setPriceMax(e.target.value)}>
            <option value="">Sin límite</option>
            {(isRent ? RENT_CAPS : SALE_CAPS).map((cap) => (
              <option key={cap} value={cap}>
                {formatNumber(cap)} €{isRent ? ' al mes' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit" className="btn btn-acento home-search-submit">Buscar casas</button>
    </form>
  );
}

export default SearchBar;
