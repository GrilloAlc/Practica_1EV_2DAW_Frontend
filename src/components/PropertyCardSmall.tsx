import { Link } from 'react-router-dom';
import './PropertyCardSmall.css';
import type { Property } from '../types';
import { formatPrice, operationLabel } from '../utils/labels';
import { coverPhoto, propertyPhotos, photoSrc, photoSrcSet } from '../utils/photos';

// Tarjeta pequeña de una casa (foto, precio, título y lugar). Se usa en "Otras casas en…" de la ficha
// (PropertyDetail), que le pasa cada casa que ha pedido a la API con getProperties
function PropertyCardSmall({ property }: { property: Property }) {
  const url = `/propiedades/${property._id}`;
  const count = propertyPhotos(property).length;

  return (
    <article className="tile">
      <Link to={url} state={{ property }} className="tile-photo" tabIndex={-1} aria-hidden="true">
          <img src={photoSrc(coverPhoto(property), 800)} srcSet={photoSrcSet(coverPhoto(property))} alt="" width={800} height={600} loading="lazy" sizes="(max-width: 700px) 100vw, 33vw" />
        <span className="tile-badge">{operationLabel(property.status)}</span>
        {count > 1 && <span className="tile-count">{count} fotos</span>}
      </Link>
      <p className="tile-price">{formatPrice(property)}</p>
      <h3 className="tile-title">
        <Link to={url} state={{ property }}>{property.title}</Link>
      </h3>
      <p className="tile-place">
        {property.type}
        {property.area ? ` · ${property.area} m²` : ''} · {property.address.city}
      </p>
    </article>
  );
}

export default PropertyCardSmall;
