import './Skeleton.css';

// Cajas grises con la forma de lo que se está cargando: la lista de casas (Propiedades), la ficha de una casa
// (PropertyDetail y el formulario del panel) y las tablas (tickets y páginas del panel)

function GreyBar({ width = '100%', height = 14, className = '' }: { width?: string | number; height?: number; className?: string }) {
  return <span className={'skeleton ' + className} style={{ width, height }} />;
}

// Anuncio horizontal del listado
function PropertyCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <span className="skeleton skeleton-card-photo" />
      <div className="skeleton-card-body">
        <GreyBar width="40%" height={26} />
        <GreyBar width="70%" height={18} />
        <GreyBar width="50%" />
        <div className="skeleton-row">
          <GreyBar width={56} height={24} />
          <GreyBar width={64} height={24} />
          <GreyBar width={72} height={24} />
        </div>
        <GreyBar />
        <GreyBar width="85%" />
      </div>
    </div>
  );
}

export function PropertyListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="properties-list" role="status" aria-label="Cargando casas">
      {Array.from({ length: count }, (_, i) => <PropertyCardSkeleton key={i} />)}
    </div>
  );
}

// Ficha de una casa
export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Cargando la casa">
      <span className="skeleton skeleton-detail-photo" aria-hidden="true" />
      <div className="skeleton-detail" aria-hidden="true">
        <div className="skeleton-stack">
          <GreyBar width="60%" height={36} />
          <GreyBar width="40%" />
          <GreyBar width="30%" height={34} />
          <GreyBar height={80} className="skeleton-gap" />
          <GreyBar />
          <GreyBar width="92%" />
          <GreyBar width="75%" />
        </div>
        <GreyBar height={260} />
      </div>
    </div>
  );
}

// Filas de una tabla
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="skeleton-table" role="status" aria-label="Cargando">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-table-row" aria-hidden="true">
          <GreyBar width={64} />
          <GreyBar width="40%" />
          <GreyBar width="15%" />
          <GreyBar width={80} height={22} />
        </div>
      ))}
    </div>
  );
}
