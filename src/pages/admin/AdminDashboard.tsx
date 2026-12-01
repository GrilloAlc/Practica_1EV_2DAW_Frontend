import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getTicketStats, getTicketsPage } from '../../api/tickets';
import { getDashboard, getPropertyStats, getTicketsByAgent, getUserStats } from '../../api/stats';
import type { AgentLoad, Dashboard, PropertyStats, UserStats } from '../../api/stats';
import { getAllUsers } from '../../api/users';
import { getErrorMessage } from '../../api/client';
import { formatDate, formatDateTime, formatNumber, priorityClass, priorityLabels, roleLabels, statusLabels } from '../../utils/labels';
import type { Ticket, TicketStats, User } from '../../types';
import { TableSkeleton } from '../../components/Skeleton';

// Con menos casos que estos, un porcentaje engaña ("83 %" de 6 tickets): solo se enseña la cifra
const MIN_FOR_PERCENT = 20;
// Semanas que enseña el gráfico de tendencia
const TREND_WEEKS = 8;

// "2026-11-05" de una fecha, en hora local
function toDay(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

// Las últimas semanas, de lunes a domingo, la actual la última
function lastWeeks(count: number) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const weeks = [];
  for (let i = count - 1; i >= 0; i--) {
    const start = new Date(monday);
    start.setDate(monday.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    weeks.push({ from: toDay(start), to: toDay(end) });
  }
  return weeks;
}

// Descarga un CSV (con ; como separador, el que abre bien Excel en español)
function downloadCsv(fileName: string, rows: (string | number)[][]) {
  const text = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

function AdminDashboard() {
  // Fechas y agente en la URL (?desde=2026-11-01&hasta=2026-11-30&agente=<id>): así se puede volver o compartir
  const [searchParams, setSearchParams] = useSearchParams();
  const from = searchParams.get('desde') || '';
  const to = searchParams.get('hasta') || '';
  const agentId = searchParams.get('agente') || '';

  const [stats, setStats] = useState<TicketStats | null>(null);
  const [unassigned, setUnassigned] = useState<Ticket[]>([]);
  const [unassignedTotal, setUnassignedTotal] = useState(0);
  const [reopen, setReopen] = useState<Ticket[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [agents, setAgents] = useState<AgentLoad[]>([]);
  const [agentList, setAgentList] = useState<User[]>([]);
  const [propertyStats, setPropertyStats] = useState<PropertyStats | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [error, setError] = useState('');
  const [rangeError, setRangeError] = useState('');
  // Tickets nuevos de cada una de las últimas semanas (null mientras llegan)
  const [trend, setTrend] = useState<{ from: string; to: string; total: number }[] | null>(null);

  // Lo que espera agente o reapertura no depende de las fechas: se pide una vez
  useEffect(() => {
    // El backend filtra los resueltos con petición de reapertura y los tickets sin agente
    Promise.all([getTicketsPage({ unassigned: true, limit: 10 }), getTicketsPage({ status: 'RESUELTO', reopenRequested: true, limit: 10 })]).then(
      ([unassignedPage, reopenPage]) => {
        // Los cerrados sin agente ya no esperan a nadie (el backend no permite excluir un estado)
        setUnassigned(unassignedPage.data.filter((t) => t.status !== 'CERRADO'));
        setUnassignedTotal(unassignedPage.pagesData.total);
        setReopen(reopenPage.data);
      },
      (err) => setError(getErrorMessage(err)),
    );
    getAllUsers({ role: 'AGENTE' }).then(setAgentList, () => setAgentList([]));
    // Usuarios por rol: el backend no la filtra por fechas
    getUserStats().then(setUserStats, () => setUserStats(null));
  }, []);

  // Cifras que cambian con las fechas (y con el agente, las de tickets)
  useEffect(() => {
    let current = true;
    const range = { from: from || undefined, to: to || undefined };
    getTicketStats({ ...range, agentId: agentId || undefined }).then(
      (result) => {
        if (!current) return;
        setStats(result);
        setError('');
      },
      (err) => {
        if (current) setError(getErrorMessage(err));
      },
    );
    // Datos de apoyo: si fallan, el resumen principal se sigue viendo
    Promise.all([getDashboard(range), getTicketsByAgent(range), getPropertyStats(range)]).then(
      ([dash, byAgent, props]) => {
        if (!current) return;
        setDashboard(dash);
        setAgents(byAgent);
        setPropertyStats(props);
      },
      () => {
        if (current) setDashboard(null);
      },
    );
    return () => {
      current = false;
    };
  }, [from, to, agentId]);

  // Tendencia: una petición a /stats/tickets por semana (con el agente elegido, si hay)
  useEffect(() => {
    let current = true;
    const weeks = lastWeeks(TREND_WEEKS);
    Promise.all(weeks.map((w) => getTicketStats({ from: w.from, to: w.to, agentId: agentId || undefined }))).then(
      (results) => {
        if (current) setTrend(weeks.map((w, i) => ({ ...w, total: results[i].total })));
      },
      () => {
        if (current) setTrend([]);
      },
    );
    return () => {
      current = false;
    };
  }, [agentId]);

  // Atajos de fechas: los últimos días hasta hoy, o desde el 1 de enero
  function showLastDays(days: number) {
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    updateFilters({ desde: toDay(start), hasta: toDay(new Date()) });
  }

  function showThisYear() {
    updateFilters({ desde: `${new Date().getFullYear()}-01-01`, hasta: toDay(new Date()) });
  }

  // Las cifras del resumen en un CSV, para abrirlas en Excel o Power BI
  function downloadSummary() {
    const rows: (string | number)[][] = [['Bloque', 'Dato', 'Valor']];
    for (const b of statusBars) rows.push(['Tickets por estado', b.label, b.value]);
    for (const b of agentBars) rows.push(['Tickets por agente', b.label, b.value]);
    for (const w of trend || []) rows.push(['Tickets nuevos por semana', `${formatDay(w.from)} - ${formatDay(w.to)}`, w.total]);
    for (const b of propertyBars) rows.push(['Casas', b.label, b.value]);
    for (const b of userBars) rows.push(['Usuarios', b.label, b.value]);
    downloadCsv(`resumen-catahome-${toDay(new Date())}.csv`, rows);
  }

  function updateFilters(values: Record<string, string>) {
    const params = new URLSearchParams(searchParams);
    for (const k in values) {
      if (values[k]) params.set(k, values[k]);
      else params.delete(k);
    }
    // No deja aplicar un rango al revés
    const newFrom = params.get('desde');
    const newTo = params.get('hasta');
    if (newFrom && newTo && newFrom > newTo) {
      setRangeError('La fecha "desde" no puede ser posterior a la fecha "hasta".');
      return;
    }
    setRangeError('');
    setSearchParams(params, { replace: true });
  }

  const pending = stats ? stats.abiertos + stats.enCurso + stats.pendienteCliente : 0;
  const filtered = Boolean(from || to || agentId);
  const agentName = agentList.find((a) => a._id === agentId)?.name;
  const roleTotal = (role: string) => userStats?.roles.find((r) => r._id === role)?.total ?? 0;

  // Tickets por estado, en el orden del ciclo de vida, enlazados a la lista filtrada
  const statusBars: BarItem[] = stats
    ? [
        { label: 'Abiertos', value: stats.abiertos, to: '/admin/tickets?estado=ABIERTO', color: 'status-abierto' },
        { label: 'En curso', value: stats.enCurso, to: '/admin/tickets?estado=EN_CURSO', color: 'status-en_curso' },
        { label: 'Pendientes del cliente', value: stats.pendienteCliente, to: '/admin/tickets?estado=PENDIENTE_CLIENTE', color: 'status-pendiente_cliente' },
        { label: 'Resueltos', value: stats.resueltos, to: '/admin/tickets?estado=RESUELTO', color: 'status-resuelto' },
        { label: 'Cerrados', value: stats.cerrados, to: '/admin/tickets?estado=CERRADO', color: 'status-cerrado' },
      ]
    : [];
  const agentBars: BarItem[] = [...agents]
    .sort((a, b) => b.total - a.total)
    .map((a) => ({
      label: a.name,
      value: a.total,
      detail: `${formatNumber(a.abiertos)} ${a.abiertos === 1 ? 'abierto' : 'abiertos'} · ${formatNumber(a.resueltos + a.cerrados)} resueltos o cerrados`,
      to: '/admin/tickets?agente=' + encodeURIComponent(a.name),
    }));
  const propertyBars: BarItem[] = propertyStats
    ? [
        { label: 'Publicadas', value: propertyStats.active, to: '/admin/propiedades' },
        { label: 'Reservadas', value: propertyStats.reservadas, to: '/admin/propiedades?estado=Reservada' },
        { label: 'Vendidas', value: propertyStats.vendidas, to: '/admin/propiedades?estado=Vendida' },
        { label: 'Alquiladas', value: propertyStats.alquiladas, to: '/admin/propiedades?estado=Alquilada' },
        { label: 'Desactivadas', value: propertyStats.inactive },
      ]
    : [];
  const userBars: BarItem[] = userStats
    ? [
        { label: 'Clientes', value: roleTotal('CLIENTE'), to: '/admin/usuarios?rol=CLIENTE' },
        { label: 'Agentes', value: roleTotal('AGENTE'), to: '/admin/usuarios?rol=AGENTE' },
        { label: 'Administradores', value: roleTotal('ADMIN'), to: '/admin/usuarios?rol=ADMIN' },
      ]
    : [];

  // Esta semana frente a la anterior (las dos últimas de la tendencia)
  const thisWeek = trend && trend.length >= 2 ? trend[trend.length - 1].total : null;
  const lastWeek = trend && trend.length >= 2 ? trend[trend.length - 2].total : null;
  let weekComparison = '';
  if (thisWeek !== null && lastWeek !== null) {
    const diff = thisWeek - lastWeek;
    weekComparison = diff === 0 ? 'Igual que la semana pasada' : `${formatNumber(Math.abs(diff))} ${diff > 0 ? 'más' : 'menos'} que la semana pasada`;
  }
  const trendMax = Math.max(1, ...(trend || []).map((w) => w.total));

  return (
    <main className="page admin-dashboard">
      <title>Resumen · Administración · CataHome</title>

      <header className="admin-head">
        <div>
          <h1 className="page-title">Resumen</h1>
          <p className="page-subtitle">
            {filtered
              ? `Tickets${agentName ? ` de ${agentName}` : ''}${from ? ` creados desde el ${formatDay(from)}` : ''}${to ? `${from ? '' : ' creados'} hasta el ${formatDay(to)}` : ''}.`
              : 'Cómo van las consultas, quién las atiende y cómo está el catálogo.'}
          </p>
        </div>
        <form className="admin-toolbar" onSubmit={(e) => e.preventDefault()} aria-label="Filtrar el resumen">
          <label>
            Desde
            <input type="date" value={from} max={to || undefined} onChange={(e) => updateFilters({ desde: e.target.value })} />
          </label>
          <label>
            Hasta
            <input type="date" value={to} min={from || undefined} onChange={(e) => updateFilters({ hasta: e.target.value })} />
          </label>
          <label>
            Agente
            <select value={agentId} onChange={(e) => updateFilters({ agente: e.target.value })}>
              <option value="">Todos</option>
              {agentList.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
            </select>
          </label>
          <div className="admin-shortcuts" role="group" aria-label="Periodos rápidos">
            <button type="button" onClick={() => showLastDays(7)}>7 días</button>
            <button type="button" onClick={() => showLastDays(30)}>30 días</button>
            <button type="button" onClick={showThisYear}>Este año</button>
          </div>
          {filtered && <button type="button" className="link-button" onClick={() => setSearchParams({}, { replace: true })}>Quitar filtros</button>}
          <button type="button" className="btn btn-outline admin-download" onClick={downloadSummary} disabled={!stats}>Descargar CSV</button>
        </form>
      </header>
      {rangeError && <p className="field-error" role="alert">{rangeError}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      {!stats && !error && <TableSkeleton rows={4} />}

      {stats && (
        <>
          {/* Cifras clave ordenadas por urgencia. El bloque en vino es lo que hay que hacer ya:
              tickets sin agente (o, si se filtra por agente, sus pendientes). Cada cifra lleva a su lista */}
          <section className="admin-kpis" aria-label="Cifras clave">
            {!agentId && (
              <Link to="/admin/tickets?agente=sin-asignar" className="admin-kpi admin-kpi-main">
                <span className="admin-kpi-label">Esperan agente</span>
                <span className="admin-kpi-value">{formatNumber(stats.sinAsignar)}</span>
                <span className="admin-kpi-note">{stats.sinAsignar > 0 ? 'Asígnalos para que alguien responda' : 'Todos tienen agente'}</span>
              </Link>
            )}
            <Link to="/admin/tickets?estado=RESUELTO&reabrir=1" className="admin-kpi">
              <span className="admin-kpi-label">Piden reabrir</span>
              <span className="admin-kpi-value">{formatNumber(reopen.length)}</span>
              <span className="admin-kpi-note">{reopen.length > 0 ? 'Acepta o rechaza la petición' : 'Ninguna petición'}</span>
            </Link>
            <Link to="/admin/tickets?estado=ABIERTO" className={agentId ? 'admin-kpi admin-kpi-main' : 'admin-kpi'}>
              <span className="admin-kpi-label">Pendientes de respuesta</span>
              <span className="admin-kpi-value">{formatNumber(pending)}</span>
              <span className="admin-kpi-note">{formatNumber(stats.abiertos)} abiertos · {formatNumber(stats.enCurso)} en curso</span>
            </Link>
            <Link to="/admin/tickets?estado=PENDIENTE_CLIENTE" className="admin-kpi">
              <span className="admin-kpi-label">Esperando al cliente</span>
              <span className="admin-kpi-value">{formatNumber(stats.pendienteCliente)}</span>
              <span className="admin-kpi-note">Ya respondidos por el equipo</span>
            </Link>
          </section>

          <div className="admin-grid">
            {/* Columna principal: lo que hay que hacer hoy */}
            <div className="admin-col">
              <section className="admin-panel" aria-labelledby="admin-trend-title">
                <div className="admin-panel-head">
                  <h2 id="admin-trend-title">Tickets nuevos por semana</h2>
                  {thisWeek !== null && (
                    <p className="admin-trend-now">
                      <strong>{formatNumber(thisWeek)}</strong> esta semana · {weekComparison}
                    </p>
                  )}
                </div>
                {trend === null ? (
                  <TableSkeleton rows={2} />
                ) : trend.length === 0 ? (
                  <p className="admin-panel-foot">No se ha podido cargar la tendencia.</p>
                ) : (
                  <ul className="admin-trend" aria-label={`Tickets nuevos en las últimas ${TREND_WEEKS} semanas`}>
                    {trend.map((w, i) => (
                      <li key={w.from} className={i === trend.length - 1 ? 'is-current' : undefined} tabIndex={0} aria-label={`Semana del ${formatDay(w.from)}: ${formatNumber(w.total)} tickets`}>
                        <span className="admin-trend-value">{formatNumber(w.total)}</span>
                        <span className="admin-trend-track" aria-hidden="true">
                          <span className="admin-trend-bar" style={{ height: `${(w.total / trendMax) * 100}%` }} />
                        </span>
                        <span className="admin-trend-label" aria-hidden="true">{formatDay(w.from).slice(0, -5)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="admin-panel" aria-labelledby="admin-status-title">
                <div className="admin-panel-head">
                  <h2 id="admin-status-title">Tickets por estado</h2>
                  <Link to="/admin/tickets">Ver todos</Link>
                </div>
                <BarList items={statusBars} total={stats.total} label="Tickets por estado" />
                <p className="admin-panel-foot">
                  {formatNumber(stats.total)} tickets en total · {formatNumber(stats.resueltos + stats.cerrados)} resueltos o cerrados
                </p>
              </section>

              {reopen.length > 0 && (
                <section className="admin-panel admin-panel-attention" aria-labelledby="admin-reopen-title">
                  <div className="admin-panel-head">
                    <h2 id="admin-reopen-title">Piden reabrir <span className="admin-count">{reopen.length}</span></h2>
                    <Link to="/admin/tickets?estado=RESUELTO&reabrir=1">Ver todas las peticiones</Link>
                  </div>
                  <TicketTable tickets={reopen} label="Tickets cuyo cliente pide reabrirlos" />
                </section>
              )}

              <section className="admin-panel" aria-labelledby="admin-unassigned-title">
                <div className="admin-panel-head">
                  <h2 id="admin-unassigned-title">Esperan agente {unassigned.length > 0 && <span className="admin-count">{unassignedTotal <= 10 ? unassigned.length : `${unassigned.length}+`}</span>}</h2>
                  <Link to="/admin/tickets?agente=sin-asignar">Ver todos sin agente</Link>
                </div>
                {unassigned.length === 0 ? (
                  <div className="empty"><strong>Todos los tickets tienen agente</strong>No hay nada pendiente de asignar.</div>
                ) : (
                  <TicketTable tickets={unassigned} label="Tickets que esperan agente" />
                )}
              </section>

              {dashboard && dashboard.recentActivity.messages.length > 0 && (
                <section className="admin-panel" aria-labelledby="admin-messages-title">
                  <div className="admin-panel-head">
                    <h2 id="admin-messages-title">Últimos mensajes</h2>
                    <Link to="/admin/actividad">Ver la actividad</Link>
                  </div>
                  <ul className="admin-activity">
                    {dashboard.recentActivity.messages.map((m) => (
                      <li key={m._id}>
                        <p className="admin-activity-head">
                          <strong>{m.author?.name || 'Usuario eliminado'}</strong>
                          {m.author?.role && <span>{roleLabels[m.author.role]}</span>}
                          <span>{formatDateTime(m.createdAt)}</span>
                        </p>
                        <p className="admin-activity-body">{m.body}</p>
                        {m.ticket && (
                          <Link to={`/admin/tickets/${m.ticket._id}`} className="admin-activity-link">
                            {m.ticket.code} · {m.ticket.subject}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Columna lateral: equipo y catálogo, en bloques de piedra */}
            <aside className="admin-col admin-col-side" aria-label="Equipo y catálogo">
              {agentBars.length > 0 && (
                <section className="admin-panel admin-panel-tint" aria-labelledby="admin-agents-title">
                  <div className="admin-panel-head">
                    <h2 id="admin-agents-title">Carga por agente</h2>
                  </div>
                  <BarList items={agentBars} label="Tickets asignados a cada agente" />
                </section>
              )}
              {propertyStats && (
                <section className="admin-panel admin-panel-tint" aria-labelledby="admin-props-title">
                  <div className="admin-panel-head">
                    <h2 id="admin-props-title">Casas</h2>
                    <Link to="/admin/propiedades">Gestionar</Link>
                  </div>
                  <BarList items={propertyBars} total={propertyStats.active + propertyStats.inactive} label="Casas por estado" />
                </section>
              )}
              {userStats && (
                <section className="admin-panel admin-panel-tint" aria-labelledby="admin-users-title">
                  <div className="admin-panel-head">
                    <h2 id="admin-users-title">Usuarios</h2>
                    <Link to="/admin/usuarios">Gestionar</Link>
                  </div>
                  <BarList items={userBars} label="Usuarios por rol" />
                  <p className="admin-panel-foot">
                    {formatNumber(userStats.active)} cuentas activas · {formatNumber(userStats.inactive)} desactivadas
                  </p>
                </section>
              )}
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

// "2026-11-05" → "5/11/2026"
function formatDay(day: string) {
  const [y, m, d] = day.split('-');
  return `${Number(d)}/${Number(m)}/${y}`;
}

// Tabla compacta para los bloques del resumen: código, asunto con su cliente debajo, prioridad y fecha
function TicketTable({ tickets, label }: { tickets: Ticket[]; label: string }) {
  return (
    <div className="admin-table-wrap">
      <table className="table table-linked admin-table-compact" aria-label={label}>
        <thead>
          <tr><th>Código</th><th>Asunto</th><th>Prioridad</th><th>Creado</th></tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t._id}>
              <td className="cell-code"><Link to={`/admin/tickets/${t._id}`}>{t.code}</Link></td>
              <td className="cell-title">
                {t.subject}
                <span className="admin-table-sub">{t.customer.name} · {statusLabels[t.status]}</span>
              </td>
              <td data-label="Prioridad"><span className={priorityClass(t.priority)}>{priorityLabels[t.priority]}</span></td>
              <td data-label="Creado" className="cell-muted cell-code">{formatDate(t.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface BarItem {
  label: string;
  value: number;
  // Texto pequeño debajo del nombre ("3 abiertos")
  detail?: string;
  // Si existe, el nombre es un enlace (por ejemplo, a la lista filtrada)
  to?: string;
  // Clase con el color de la barra (los estados usan el mismo color que en las tablas)
  color?: string;
}

// Barras del resumen (tickets por estado, por agente, casas y usuarios): nombre a la izquierda, barra en vino y la cifra al final.
// Cada barra es proporcional al valor más alto; las cifras van siempre escritas, así no depende del color.
// Es una lista (<ul>) con texto real: los lectores de pantalla la leen como "Abiertos, 12 de 40"
function BarList({ items, total, label }: { items: BarItem[]; total?: number; label: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const sum = total ?? items.reduce((s, i) => s + i.value, 0);
  const showPercent = sum >= MIN_FOR_PERCENT;

  return (
    <ul className="bar-list" aria-label={label}>
      {items.map((item) => {
        const share = sum ? Math.round((item.value / sum) * 100) : 0;
        return (
          <li key={item.label} className="bar-list-item" title={`${item.label}: ${formatNumber(item.value)}${showPercent ? ` (${share} %)` : ''}`}>
            <span className="bar-list-name">
              {item.to ? <Link to={item.to}>{item.label}</Link> : item.label}
              {item.detail && <small>{item.detail}</small>}
            </span>
            <span className="bar-list-track" aria-hidden="true">
              <span className={item.color ? `bar-list-bar ${item.color}` : 'bar-list-bar'} style={{ width: `${(item.value / max) * 100}%` }} />
            </span>
            <span className="bar-list-value">
              {formatNumber(item.value)}
              {showPercent && <small>{share} %</small>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default AdminDashboard;
