import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SAMPLE_IMAGES, useApp } from '../context/AppContext';
import ThemeToggle from '../components/ThemeToggle';

const PIN_POSITIONS = [
  'top-xl left-xl',
  'top-2xl right-2xl',
  'bottom-xl left-1/3',
  'bottom-lg right-xl',
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { state, updateFolderAuditStatus, setActiveFolderId, switchRole, logout } = useApp();
  const [selectedId, setSelectedId] = useState(state.folders[0]?.id);
  const [activeNav, setActiveNav] = useState('auditoria');

  const selectedFolder =
    state.folders.find((f) => f.id === selectedId) || state.folders[0];

  const verifiedCount = state.folders.filter((f) => f.auditStatus === 'Verificado').length;
  const pendingCount = state.folders.filter((f) => f.auditStatus !== 'Verificado').length;

  const handleRoleSwitch = (e) => {
    const next = e.target.value;
    if (next === 'logout') {
      logout();
      navigate('/');
      return;
    }
    switchRole(next);
    if (next === 'usuario') navigate('/escaner');
    else if (next === 'dev') navigate('/dev');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:shrink-0 min-h-screen bg-secondary text-on-secondary border-r border-outline-variant">
        <div className="p-lg border-b border-outline-variant/30 flex items-center gap-sm">
          <div className="w-xl h-xl rounded bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-title-md" aria-hidden="true">
              qr_code_scanner
            </span>
          </div>
          <div>
            <p className="font-headline text-title-md text-on-secondary leading-tight">
              ComercioScan AI
            </p>
            <p className="font-body text-body-sm text-secondary-container">Rol: Administrador</p>
          </div>
        </div>

        <nav aria-label="Menú lateral de administrador" className="flex-1 p-md flex flex-col gap-xs">
          {[
            { id: 'auditoria', label: 'Auditoría de Comercios', icon: 'fact_check', href: '#auditoria' },
            { id: 'mapa-gps', label: 'Mapa de Pines GPS', icon: 'map', href: '#mapa-gps' },
            { id: 'revision', label: 'Documentos y Fotos', icon: 'photo_library', href: '#revision' },
            { id: 'usuarios', label: 'Gestión de Usuarios', icon: 'group', href: '#usuarios' },
          ].map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setActiveNav(item.id)}
              className={`flex items-center gap-sm px-md py-sm rounded font-label text-label-md transition-colors duration-state-change ${
                activeNav === item.id
                  ? 'bg-primary text-on-primary'
                  : 'text-secondary-container hover:bg-surface-container-lowest/10'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="p-md border-t border-outline-variant/30 flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-sm">
            <span className="font-label text-label-sm text-secondary-container">Apariencia</span>
            <ThemeToggle variant="header" />
          </div>
          <select
            aria-label="Cambiar rol"
            value="admin"
            onChange={handleRoleSwitch}
            className="w-full px-sm py-xs rounded bg-surface-container-lowest/10 border border-outline-variant/30 text-on-secondary font-label text-label-sm cursor-pointer"
          >
            <option value="admin" className="text-on-surface bg-surface-container-lowest">
              Rol: Administrador
            </option>
            <option value="usuario" className="text-on-surface bg-surface-container-lowest">
              Ir a Escáner (Usuario)
            </option>
            <option value="dev" className="text-on-surface bg-surface-container-lowest">
              Ir a Consola Dev
            </option>
            <option value="logout" className="text-error bg-surface-container-lowest">
              Cerrar Sesión
            </option>
          </select>

          <div className="flex items-center gap-sm pt-xs">
            <div className="w-xl h-xl rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-sm shrink-0">
              ML
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-on-secondary truncate">María Laura Díaz</p>
              <p className="font-body text-body-sm text-secondary-container truncate">
                Supervisor Regional
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-20 bg-secondary text-on-secondary px-lg py-md border-b border-outline-variant flex items-center justify-between gap-md">
        <div className="flex items-center gap-sm">
          <div className="w-xl h-xl rounded bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-title-md" aria-hidden="true">
              qr_code_scanner
            </span>
          </div>
          <div>
            <h1 className="font-headline text-title-md text-on-secondary leading-tight">
              ComercioScan AI
            </h1>
            <p className="font-body text-body-sm text-secondary-container">Panel Administrador</p>
          </div>
        </div>
        <div className="flex items-center gap-sm">
          <ThemeToggle variant="header" />
          <select
            aria-label="Cambiar rol móvil"
          value="admin"
          onChange={handleRoleSwitch}
          className="px-sm py-xs rounded bg-surface-container-lowest/10 border border-outline-variant/30 text-on-secondary font-label text-label-sm"
        >
          <option value="admin" className="text-on-surface bg-surface-container-lowest">
            Admin
          </option>
          <option value="usuario" className="text-on-surface bg-surface-container-lowest">
            Usuario
          </option>
          <option value="dev" className="text-on-surface bg-surface-container-lowest">
            Dev
          </option>
          <option value="logout" className="text-error bg-surface-container-lowest">
            Salir
          </option>
        </select>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="auditoria"
        className="flex-1 flex flex-col gap-xl p-lg lg:p-xl pb-3xl lg:pb-xl max-w-6xl w-full mx-auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Auditoría de Comercios y Mapa GPS
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Supervisión en tiempo real de expedientes capturados, coordenadas y evidencias
              fotográficas.
            </p>
          </div>
          <Link
            to="/carpetas"
            onClick={() => setActiveFolderId(selectedFolder.id)}
            className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              folder_open
            </span>
            <span>Explorar Carpetas PDF</span>
          </Link>
        </div>

        {/* KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-md" aria-label="Métricas de auditoría">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-xs shadow-sm">
            <span className="font-label text-label-sm text-on-surface-variant">
              Comercios Registrados
            </span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {145 + state.folders.length}
            </span>
            <span className="font-body text-body-sm text-tertiary">+12 esta semana</span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-xs shadow-sm">
            <span className="font-label text-label-sm text-on-surface-variant">
              Verificados por IA
            </span>
            <span className="font-headline text-headline-lg text-tertiary tabular-nums">
              {130 + verifiedCount}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">89.2% aprobación</span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-xs shadow-sm">
            <span className="font-label text-label-sm text-on-surface-variant">
              Pendientes de Revisión
            </span>
            <span className="font-headline text-headline-lg text-warning tabular-nums">
              {15 + pendingCount}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Requieren validación
            </span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-xs shadow-sm">
            <span className="font-label text-label-sm text-on-surface-variant">
              Capturadores Activos
            </span>
            <span className="font-headline text-headline-lg text-primary tabular-nums">14</span>
            <span className="font-body text-body-sm text-on-surface-variant">En campo hoy</span>
          </article>
        </section>

        {/* Map + Inspection Split */}
        <section id="mapa-gps" className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch">
          {/* Vector Map */}
          <article className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
            <header className="flex items-center justify-between gap-md">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  Mapa de Capturas Georreferenciadas
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Área Metropolitana · Haz clic en un pin para auditar
                </p>
              </div>
              <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                <span className="inline-block w-sm h-sm rounded-full bg-tertiary" aria-hidden="true" />
                <span>GPS en vivo</span>
              </span>
            </header>

            <div className="relative flex-1 min-h-64 rounded bg-surface-container-low border border-outline-variant overflow-hidden p-lg">
              <div className="grid grid-cols-4 grid-rows-3 gap-lg h-full opacity-40 pointer-events-none">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="border-r border-b border-outline-variant" />
                ))}
              </div>

              {state.folders.slice(0, 4).map((folder, index) => {
                const posClass = PIN_POSITIONS[index % PIN_POSITIONS.length];
                const isSelected = folder.id === selectedFolder.id;
                const badgeColor =
                  folder.auditStatus === 'Verificado'
                    ? 'bg-tertiary text-on-tertiary'
                    : folder.auditStatus === 'Re-escaneo solicitado'
                      ? 'bg-error text-on-error'
                      : 'bg-warning text-on-warning';

                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setSelectedId(folder.id)}
                    className={`absolute ${posClass} inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm shadow-sm transition-transform ${badgeColor} ${
                      isSelected ? 'ring-2 ring-offset-2 ring-primary scale-105' : 'hover:opacity-90'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                    <span className="max-w-[140px] truncate">{folder.name}</span>
                  </button>
                );
              })}
            </div>
          </article>

          {/* Inspection Card */}
          <article
            id="revision"
            className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm"
          >
            <header className="flex items-start justify-between gap-sm">
              <div>
                <h2 className="font-title text-title-md text-on-surface">{selectedFolder.name}</h2>
                <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                  {selectedFolder.rif} · {selectedFolder.coords}
                </p>
              </div>
              <span
                className={`px-sm py-xs rounded-full font-label text-label-sm shrink-0 ${
                  selectedFolder.auditStatus === 'Verificado'
                    ? 'bg-tertiary-container text-on-tertiary-container'
                    : selectedFolder.auditStatus === 'Re-escaneo solicitado'
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {selectedFolder.auditStatus}
              </span>
            </header>

            <div className="grid grid-cols-3 gap-sm">
              <img
                src={selectedFolder.photos?.fachada?.[0]?.url || SAMPLE_IMAGES.fachada}
                alt="Fachada"
                className="w-full aspect-video object-cover rounded border border-outline-variant"
              />
              <img
                src={selectedFolder.photos?.interior?.[0]?.url || SAMPLE_IMAGES.interior}
                alt="Interior"
                className="w-full aspect-video object-cover rounded border border-outline-variant"
              />
              <img
                src={selectedFolder.photos?.inventario?.[0]?.url || SAMPLE_IMAGES.inventario}
                alt="Inventario"
                className="w-full aspect-video object-cover rounded border border-outline-variant"
              />
            </div>

            <p className="font-body text-body-sm text-on-surface-variant">
              Capturador: <strong className="text-on-surface">{selectedFolder.capturer}</strong> ·{' '}
              {selectedFolder.documents.length} documentos legales +{' '}
              {(selectedFolder.photos?.fachada?.length || 0) +
                (selectedFolder.photos?.interior?.length || 0) +
                (selectedFolder.photos?.inventario?.length || 0)}{' '}
              fotos de inspección.
            </p>

            <div className="grid grid-cols-2 gap-sm mt-auto pt-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => updateFolderAuditStatus(selectedFolder.id, 'Verificado')}
                className="px-md py-sm rounded bg-tertiary text-on-tertiary font-label text-label-md hover:opacity-90"
              >
                Aprobar Registro
              </button>
              <button
                type="button"
                onClick={() => updateFolderAuditStatus(selectedFolder.id, 'Re-escaneo solicitado')}
                className="px-md py-sm rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container"
              >
                Solicitar Re-escaneo
              </button>
            </div>
          </article>
        </section>

        {/* User Management Table */}
        <section
          id="usuarios"
          className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
        >
          <header className="px-lg py-md border-b border-outline-variant flex items-center justify-between gap-md">
            <h2 className="font-title text-title-md text-on-surface">
              Gestión de Capturadores y Usuarios
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant">3 activos</span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Usuario
                  </th>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Rol
                  </th>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Capturas Hoy
                  </th>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                <tr>
                  <td className="px-lg py-md font-body text-body-md text-on-surface font-medium">
                    Carlos Eduardo Mendoza
                  </td>
                  <td className="px-lg py-md font-body text-body-sm text-on-surface-variant">
                    Capturador en campo
                  </td>
                  <td className="px-lg py-md font-mono text-mono-md text-on-surface tabular-nums">9</td>
                  <td className="px-lg py-md">
                    <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                      Activo
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-lg py-md font-body text-body-md text-on-surface font-medium">
                    Ana Sofía Rojas
                  </td>
                  <td className="px-lg py-md font-body text-body-sm text-on-surface-variant">
                    Capturador en campo
                  </td>
                  <td className="px-lg py-md font-mono text-mono-md text-on-surface tabular-nums">7</td>
                  <td className="px-lg py-md">
                    <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                      Activo
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-lg py-md font-body text-body-md text-on-surface font-medium">
                    Luis Alberto Beltrán
                  </td>
                  <td className="px-lg py-md font-body text-body-sm text-on-surface-variant">
                    Auditor Junior
                  </td>
                  <td className="px-lg py-md font-mono text-mono-md text-on-surface tabular-nums">3</td>
                  <td className="px-lg py-md">
                    <span className="px-sm py-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                      Revisión
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Bar */}
      <nav
        aria-label="Navegación móvil administrador"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface-container-lowest border-t border-outline-variant"
      >
        <div className="grid grid-cols-4 h-3xl items-center">
          <a
            href="#auditoria"
            className="flex flex-col items-center justify-center gap-xs text-primary font-label text-label-sm"
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              fact_check
            </span>
            <span>Auditoría</span>
          </a>
          <a
            href="#mapa-gps"
            className="flex flex-col items-center justify-center gap-xs text-on-surface-variant font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              map
            </span>
            <span>Mapa GPS</span>
          </a>
          <a
            href="#revision"
            className="flex flex-col items-center justify-center gap-xs text-on-surface-variant font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              photo_library
            </span>
            <span>Fotos</span>
          </a>
          <a
            href="#usuarios"
            className="flex flex-col items-center justify-center gap-xs text-on-surface-variant font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              group
            </span>
            <span>Usuarios</span>
          </a>
        </div>
      </nav>
    </div>
  );
}
