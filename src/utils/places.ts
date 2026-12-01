// Dirección real elegida de las sugerencias
export interface FoundAddress {
  street: string;
  number: string;
  postalCode: string;
  city: string;
  province: string;
  lat: number;
  lng: number;
}

export function formatAddress(a: FoundAddress) {
  return `${a.street}${a.number ? ' ' + a.number : ''}, ${a.postalCode ? a.postalCode + ' ' : ''}${a.city} (${a.province})`;
}


// Las dos primeras cifras del código postal indican la provincia
const PROVINCES: Record<string, string> = {
  '01': 'Álava', '02': 'Albacete', '03': 'Alicante', '04': 'Almería', '05': 'Ávila', '06': 'Badajoz',
  '07': 'Illes Balears', '08': 'Barcelona', '09': 'Burgos', '10': 'Cáceres', '11': 'Cádiz', '12': 'Castellón',
  '13': 'Ciudad Real', '14': 'Córdoba', '15': 'A Coruña', '16': 'Cuenca', '17': 'Girona', '18': 'Granada',
  '19': 'Guadalajara', '20': 'Gipuzkoa', '21': 'Huelva', '22': 'Huesca', '23': 'Jaén', '24': 'León',
  '25': 'Lleida', '26': 'La Rioja', '27': 'Lugo', '28': 'Madrid', '29': 'Málaga', '30': 'Murcia',
  '31': 'Navarra', '32': 'Ourense', '33': 'Asturias', '34': 'Palencia', '35': 'Las Palmas', '36': 'Pontevedra',
  '37': 'Salamanca', '38': 'Santa Cruz de Tenerife', '39': 'Cantabria', '40': 'Segovia', '41': 'Sevilla',
  '42': 'Soria', '43': 'Tarragona', '44': 'Teruel', '45': 'Toledo', '46': 'Valencia', '47': 'Valladolid',
  '48': 'Bizkaia', '49': 'Zamora', '50': 'Zaragoza', '51': 'Ceuta', '52': 'Melilla',
};

// Las provincias en orden alfabético, para el filtro del listado
const PROVINCE_NAMES = Object.values(PROVINCES).sort((a, b) => a.localeCompare(b, 'es'));

export function provinceFromPostalCode(postalCode: string) {
  return PROVINCES[postalCode.slice(0, 2)] || '';
}

// Respuesta de Photon (buscador de direcciones de OpenStreetMap): https://photon.komoot.io
interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    countrycode?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
    locality?: string;
    district?: string;
    county?: string;
    state?: string;
  };
}

// Solo España: mismos límites de latitud y longitud que valida el backend
const SPAIN_BBOX = '-18,27,5,44';

function toAddress(feature: PhotonFeature): FoundAddress | null {
  const p = feature.properties;
  const street = p.street || p.name;
  const city = p.city || p.locality || p.district;
  if (p.countrycode !== 'ES' || !street || !city) return null;
  const [lng, lat] = feature.geometry.coordinates;
  return {
    street,
    number: p.housenumber || '',
    postalCode: p.postcode || '',
    city,
    province: provinceFromPostalCode(p.postcode || '') || p.state || city,
    lat,
    lng,
  };
}

// Busca direcciones reales en España a partir de un texto.
// Con "near" salen antes los resultados cercanos a ese punto.
export async function searchAddresses(text: string, signal?: AbortSignal, near?: { lat: number; lng: number }) {
  let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&limit=${near ? 15 : 8}&bbox=${SPAIN_BBOX}`;
  if (near) url += `&lat=${near.lat}&lon=${near.lng}`;
  const res = await fetch(url, { signal });
  const data = await res.json();
  return (data.features as PhotonFeature[]).map(toAddress).filter((a): a is FoundAddress => a !== null);
}

// Quita tildes, mayúsculas y palabras como "calle" o "de" para comparar nombres de calle
// ("Calle de Alcalá" y "Calle Alcalá" son la misma)
function simplifyStreet(text: string) {
  const skip = ['calle', 'c', 'avenida', 'av', 'avda', 'plaza', 'pl', 'paseo', 'de', 'del', 'la', 'el', 'los', 'las', 'en', "d'", 'carrer', 'rua'];
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !skip.includes(w))
    .join(' ');
}

// Busca el portal exacto (calle + número) para colocar bien el punto en el mapa.
// Devuelve null si OpenStreetMap no tiene ese número en esa calle.
export async function findExactAddress(a: FoundAddress, signal?: AbortSignal) {
  const number = a.number.trim().toLowerCase();
  if (!number) return null;
  // Sin código postal: una calle larga tiene varios y el de la calle elegida puede no ser el del portal
  const list = await searchAddresses(`${a.street} ${number}, ${a.city}`, signal, a);
  return list.find((b) =>
    b.number.toLowerCase() === number &&
    simplifyStreet(b.street) === simplifyStreet(a.street) &&
    b.city === a.city,
  ) || null;
}

// Ciudades para las sugerencias del buscador.
// El backend filtra por ciudad exacta ("Málaga" no es "malaga"), así que lo que se escribe se convierte al
// nombre con el que se guardan las casas: sin importar mayúsculas ni tildes y con algunos nombres alternativos.

export const CITIES = [
  'A Coruña', 'Adeje', 'Albacete', 'Alcobendas', 'Alicante', 'Almería', 'Altea', 'Andratx', 'Ávila', 'Badajoz',
  'Barcelona', 'Begur', 'Benahavís', 'Bilbao', 'Burgos', 'Cáceres', 'Cadaqués', 'Cádiz', 'Castelldefels',
  'Castellón de la Plana', 'Ciudad Real', 'Ciutadella de Menorca', 'Córdoba', 'Cuenca', 'Dénia', 'Estepona', 'Getxo',
  'Gijón', 'Girona', 'Granada', 'Guadalajara', 'Huelva', 'Huesca', 'Ibiza', 'Jaén', 'Jávea', 'Las Palmas de Gran Canaria',
  'Las Rozas de Madrid', 'León', 'Lleida', 'Logroño', 'Lugo', 'Madrid', 'Majadahonda', 'Málaga', 'Marbella', 'Mijas',
  'Murcia', 'Nerja', 'Ourense', 'Oviedo', 'Palencia', 'Palma', 'Pamplona', 'Pollença', 'Pontevedra', 'Pozuelo de Alarcón',
  'Salamanca', 'San Roque', 'San Sebastián', 'Santa Cruz de Tenerife', 'Santa Eulària des Riu', 'Santander', 'Segovia',
  'Sevilla', 'Sitges', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid', 'Vejer de la Frontera', 'Vigo',
  'Vitoria-Gasteiz', 'Zamora', 'Zaragoza',
];

// Otros nombres con los que se busca una ciudad (o un barrio que pertenece a otro municipio)
const ALIASES: Record<string, string> = {
  'la coruna': 'A Coruña',
  coruna: 'A Coruña',
  alacant: 'Alicante',
  castellon: 'Castellón de la Plana',
  ciutadella: 'Ciutadella de Menorca',
  donostia: 'San Sebastián',
  'donostia san sebastian': 'San Sebastián',
  eivissa: 'Ibiza',
  gerona: 'Girona',
  lerida: 'Lleida',
  'la moraleja': 'Alcobendas',
  moraleja: 'Alcobendas',
  'las palmas': 'Las Palmas de Gran Canaria',
  'las rozas': 'Las Rozas de Madrid',
  'palma de mallorca': 'Palma',
  pozuelo: 'Pozuelo de Alarcón',
  'puerto banus': 'Marbella',
  'nueva andalucia': 'Marbella',
  'santa eulalia': 'Santa Eulària des Riu',
  'santa eularia': 'Santa Eulària des Riu',
  sotogrande: 'San Roque',
  tenerife: 'Santa Cruz de Tenerife',
  valencia: 'Valencia',
  vejer: 'Vejer de la Frontera',
  vitoria: 'Vitoria-Gasteiz',
  xabia: 'Jávea',
};

// "Málaga" → "malaga"; "Donostia / San Sebastián" → "donostia san sebastian"
function simplifyCityName(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const CITY_BY_SIMPLE_NAME = new Map(CITIES.map((c) => [simplifyCityName(c), c]));
const SMALL_WORDS = ['de', 'del', 'la', 'las', 'los', 'el', 'y', 'des', 'a'];

// Nombre de la ciudad tal y como está guardado. Si no se conoce y está escrito todo en minúsculas,
// se pone mayúscula al inicio de cada palabra; si ya trae mayúsculas ("Sant Sadurní d'Anoia"), se deja igual
export function correctCityName(input: string) {
  const text = input.trim().replace(/\s+/g, ' ');
  if (!text) return '';
  const key = simplifyCityName(text);
  const known = ALIASES[key] || CITY_BY_SIMPLE_NAME.get(key);
  if (known) return known;
  if (text !== text.toLowerCase()) return text;
  return text
    .split(' ')
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (i > 0 && SMALL_WORDS.includes(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

// ---------- Campo "Zona" del listado: una ciudad, una provincia o un código postal en el mismo campo ----------

const PROVINCE_SUFFIX = ' (provincia)';

// Sugerencias del campo: las ciudades y, después, las provincias marcadas como tales
export function zoneSuggestions() {
  return [...CITIES, ...PROVINCE_NAMES.map((p) => p + PROVINCE_SUFFIX)];
}

// Texto escrito → filtros del backend. 5 números = código postal; "X (provincia)" o una provincia que no es
// ciudad = provincia; lo demás, ciudad
export function zoneFromText(input: string): { city: string; province: string; postalCode: string } {
  const text = input.trim();
  const none = { city: '', province: '', postalCode: '' };
  if (!text) return none;
  if (/^\d{5}$/.test(text)) return { ...none, postalCode: text };
  const withoutSuffix = text.endsWith(PROVINCE_SUFFIX) ? text.slice(0, -PROVINCE_SUFFIX.length) : null;
  const province = PROVINCE_NAMES.find((p) => simplifyCityName(p) === simplifyCityName(withoutSuffix ?? text));
  if (province && (withoutSuffix !== null || !CITY_BY_SIMPLE_NAME.has(simplifyCityName(text)))) return { ...none, province };
  return { ...none, city: correctCityName(text) };
}

// Filtros de la URL → texto del campo
export function zoneToText(city: string | null, province: string | null, postalCode: string | null) {
  if (city) return correctCityName(city);
  if (province) return province + PROVINCE_SUFFIX;
  return postalCode || '';
}
