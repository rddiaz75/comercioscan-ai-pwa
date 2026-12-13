import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ThemeToggle from '../components/ThemeToggle';
import UserManagementSection from '../components/UserManagementSection';
import SystemAuditSection from '../components/SystemAuditSection';

export default function DevConsolePage() {
  const navigate = useNavigate();
  const {
    state,
    addSchemaField,
    toggleSchemaFieldEnabled,
    setOcrThreshold,
    togglePermission,
    switchRole,
    logout,
  } = useApp();

  const [activeNav, setActiveNav] = useState('constructor');
  const [showAddModal, setShowAddModal] = useState(false);
  const [fieldName, setFieldName] = useState('');
  const [fieldMeta, setFieldMeta] = useState('Bloque 2 · Validación alfanumérica');

  const handleRoleSwitch = (e) => {
    const next = e.target.value;
    if (next === 'logout') {
      logout();
      navigate('/');
      return;
    }
    switchRole(next);
    if (next === 'usuario') navigate('/escaner');
    else if (next === 'admin') navigate('/admin');
  };

  const handleAddField = (e) => {
    e.preventDefault();
    if (!fieldName.trim()) return;
    addSchemaField(fieldName.trim().toLowerCase().replace(/\s+/g, '_'), fieldMeta.trim());
    setFieldName('');
    setShowAddModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:shrink-0 min-h-screen bg-secondary text-on-secondary border-r border-outline-variant">
        <div className="p-lg border-b border-outline-variant/30 flex items-center gap-sm">
          <div className="w-xl h-xl rounded bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-title-md" aria-hidden="true">
              terminal
            </span>
          </div>
          <div>
            <p className="font-headline text-title-md text-on-secondary leading-tight">
              ComercioScan AI
            </p>
            <p className="font-body text-body-sm text-secondary-container">Rol: Desarrollador</p>
          </div>
        </div>

        <nav aria-label="Menú lateral de desarrollador" className="flex-1 p-md flex flex-col gap-xs">
          {[
            { id: 'constructor', label: 'Constructor de Campos', icon: 'view_quilt', href: '#constructor' },
            { id: 'reglas-ia', label: 'Reglas OCR / Visión IA', icon: 'tune', href: '#reglas-ia' },
            { id: 'logs-api', label: 'Logs de API', icon: 'data_object', href: '#logs-api' },
            { id: 'permisos', label: 'Permisos del Sistema', icon: 'admin_panel_settings', href: '#permisos' },
            { id: 'usuarios', label: 'Gestión de Usuarios', icon: 'group', href: '#usuarios' },
            { id: 'auditoria-sistema', label: 'Auditoría del Sistema', icon: 'history', href: '#auditoria-sistema' },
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
            value="dev"
            onChange={handleRoleSwitch}
            className="w-full px-sm py-xs rounded bg-surface-container-lowest/10 border border-outline-variant/30 text-on-secondary font-label text-label-sm cursor-pointer"
          >
            <option value="dev" className="text-on-surface bg-surface-container-lowest">
              Rol: Desarrollador
            </option>
            <option value="usuario" className="text-on-surface bg-surface-container-lowest">
              Ir a Escáner (Usuario)
            </option>
            <option value="admin" className="text-on-surface bg-surface-container-lowest">
              Ir a Panel Admin
            </option>
            <option value="logout" className="text-error bg-surface-container-lowest">
              Cerrar Sesión
            </option>
          </select>

          <div className="flex items-center gap-sm pt-xs">
            <div className="w-xl h-xl rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-sm shrink-0">
              JR
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-on-secondary truncate">Javier Ramírez</p>
              <p className="font-mono text-body-sm text-secondary-container truncate">DEV-AUTH-2026</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-20 bg-secondary text-on-secondary px-lg py-md border-b border-outline-variant flex items-center justify-between gap-md">
        <div className="flex items-center gap-sm">
          <div className="w-xl h-xl rounded bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-title-md" aria-hidden="true">
              terminal
            </span>
          </div>
          <div>
            <h1 className="font-headline text-title-md text-on-secondary leading-tight">
              ComercioScan AI
            </h1>
            <p className="font-body text-body-sm text-secondary-container">Consola Desarrollador</p>
          </div>
        </div>
        <div className="flex items-center gap-sm">
          <ThemeToggle variant="header" />
          <select
            aria-label="Cambiar rol móvil"
          value="dev"
          onChange={handleRoleSwitch}
          className="px-sm py-xs rounded bg-surface-container-lowest/10 border border-outline-variant/30 text-on-secondary font-label text-label-sm"
        >
          <option value="dev" className="text-on-surface bg-surface-container-lowest">
            Dev
          </option>
          <option value="usuario" className="text-on-surface bg-surface-container-lowest">
            Usuario
          </option>
          <option value="admin" className="text-on-surface bg-surface-container-lowest">
            Admin
          </option>
          <option value="logout" className="text-error bg-surface-container-lowest">
            Salir
          </option>
        </select>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-xl p-lg lg:p-xl pb-3xl lg:pb-xl max-w-6xl w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Constructor de Campos y Reglas IA
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Configuración dinámica del esquema de captura, umbrales OCR/Visión IA y monitoreo de
              API.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Agregar Campo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          {/* Dynamic Form Field Builder */}
          <section
            id="constructor"
            className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm"
          >
            <header className="flex items-center justify-between gap-md pb-sm border-b border-outline-variant">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  Constructor Dinámico del Formulario
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Habilita o deshabilita cada campo; los deshabilitados se ocultan en Escáner y
                  Formulario.
                </p>
              </div>
              <span className="font-mono text-label-sm text-on-surface-variant shrink-0">
                {state.schemaFields.filter((f) => f.enabled !== false).length}/
                {state.schemaFields.length} activos
              </span>
            </header>

            <ul className="flex flex-col gap-sm max-h-[460px] overflow-y-auto pr-xs">
              {state.schemaFields.map((field) => {
                const isEnabled = field.enabled !== false;
                return (
                  <li
                    key={field.id}
                    className={`p-md rounded border flex items-center justify-between gap-md transition-opacity ${
                      isEnabled
                        ? 'bg-surface-container-low border-outline-variant'
                        : 'bg-surface-container-low/50 border-outline-variant/50 opacity-65'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface">
                        {field.name}{' '}
                        <span className="font-mono text-body-sm text-on-surface-variant font-normal">
                          ({field.id})
                        </span>
                      </p>
                      <p className="font-mono text-body-sm text-on-surface-variant">{field.meta}</p>
                    </div>
                    <div className="flex items-center gap-sm shrink-0">
                      <span
                        className={`hidden sm:inline-flex px-sm py-xs rounded-full font-label text-label-sm ${
                          field.badgeType === 'primary'
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-tertiary-container text-on-tertiary-container'
                        }`}
                      >
                        {field.badge}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isEnabled}
                        onClick={() => toggleSchemaFieldEnabled(field.id)}
                        className={`px-sm py-xs rounded-full font-label text-label-sm transition-colors ${
                          isEnabled
                            ? 'bg-tertiary text-on-tertiary'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {isEnabled ? 'Habilitado' : 'Deshabilitado'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* OCR / Vision Rules & Permissions */}
          <section id="reglas-ia" className="lg:col-span-5 flex flex-col gap-lg">
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
              <h2 className="font-title text-title-md text-on-surface">Reglas de Extracción IA</h2>
              <div className="flex flex-col gap-sm">
                <div className="flex flex-col gap-xs">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="ocr-threshold"
                      className="font-body text-body-md text-on-surface"
                    >
                      Umbral mínimo de confianza OCR
                    </label>
                    <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
                      {state.ocrThreshold}%
                    </span>
                  </div>
                  <input
                    id="ocr-threshold"
                    type="range"
                    min="75"
                    max="99"
                    value={state.ocrThreshold}
                    onChange={(e) => setOcrThreshold(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-surface">
                    Clasificación automática de fotos
                  </span>
                  <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                    Activa
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-surface">
                    Validación de módulo bancario
                  </span>
                  <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                    Estricta
                  </span>
                </div>
              </div>
            </article>

            <article
              id="permisos"
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm"
            >
              <h2 className="font-title text-title-md text-on-surface">Permisos del Sistema</h2>
              <label className="flex items-center justify-between gap-md cursor-pointer">
                <span className="font-body text-body-md text-on-surface">
                  Exportación PDF sin conexión (PWA)
                </span>
                <input
                  type="checkbox"
                  checked={state.permissions.offlinePdf}
                  onChange={() => togglePermission('offlinePdf')}
                  className="rounded border-outline-variant text-primary focus:ring-primary"
                />
              </label>
              <label className="flex items-center justify-between gap-md cursor-pointer">
                <span className="font-body text-body-md text-on-surface">
                  Georreferencia GPS obligatoria
                </span>
                <input
                  type="checkbox"
                  checked={state.permissions.mandatoryGps}
                  onChange={() => togglePermission('mandatoryGps')}
                  className="rounded border-outline-variant text-primary focus:ring-primary"
                />
              </label>
            </article>
          </section>
        </div>

        {/* API Logs Table */}
        <section
          id="logs-api"
          className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
        >
          <header className="px-lg py-md border-b border-outline-variant flex items-center justify-between gap-md">
            <h2 className="font-title text-title-md text-on-surface">Logs de API en Tiempo Real</h2>
            <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-mono text-label-sm">
              99.94% Uptime
            </span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">Hora</th>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Endpoint
                  </th>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Estado
                  </th>
                  <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">
                    Latencia
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono text-mono-md">
                {state.apiLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-lg py-sm text-on-surface-variant tabular-nums">{log.time}</td>
                    <td className="px-lg py-sm text-on-surface">{log.endpoint}</td>
                    <td className="px-lg py-sm">
                      <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                        {log.status}
                      </span>
                    </td>
                    <td className="px-lg py-sm text-on-surface tabular-nums">{log.latency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {/* Gestión de Usuarios y Auditoría del Sistema */}
        <UserManagementSection allowDevRole={true} />
        <SystemAuditSection />
      </main>

      {/* Mobile Bottom Bar */}
      <nav
        aria-label="Navegación móvil desarrollador"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface-container-lowest border-t border-outline-variant"
      >
        <div className="grid grid-cols-4 h-3xl items-center">
          <a
            href="#constructor"
            className="flex flex-col items-center justify-center gap-xs text-primary font-label text-label-sm"
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              view_quilt
            </span>
            <span>Campos</span>
          </a>
          <a
            href="#reglas-ia"
            className="flex flex-col items-center justify-center gap-xs text-on-surface-variant font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              tune
            </span>
            <span>Reglas IA</span>
          </a>
          <a
            href="#logs-api"
            className="flex flex-col items-center justify-center gap-xs text-on-surface-variant font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              data_object
            </span>
            <span>Logs API</span>
          </a>
          <a
            href="#permisos"
            className="flex flex-col items-center justify-center gap-xs text-on-surface-variant font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Permisos</span>
          </a>
        </div>
      </nav>

      {/* Modal: Agregar Campo */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-scrim/60 flex items-center justify-center p-lg">
          <form
            onSubmit={handleAddField}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-lg shadow-xl flex flex-col gap-md"
          >
            <h2 className="font-title text-title-md text-on-surface">
              Agregar Campo al Esquema
            </h2>
            <div className="flex flex-col gap-xs">
              <label htmlFor="new-field-name" className="font-label text-label-sm text-on-surface-variant">
                Identificador del campo (snake_case)
              </label>
              <input
                id="new-field-name"
                type="text"
                required
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                placeholder="ej. licencia_municipal"
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-xs">
              <label htmlFor="new-field-meta" className="font-label text-label-sm text-on-surface-variant">
                Regla / Ubicación en formulario
              </label>
              <input
                id="new-field-meta"
                type="text"
                required
                value={fieldMeta}
                onChange={(e) => setFieldMeta(e.target.value)}
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex gap-sm justify-end pt-sm">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-md py-sm rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
              >
                Agregar Campo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
