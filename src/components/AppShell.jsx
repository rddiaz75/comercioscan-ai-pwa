import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ThemeToggle from './ThemeToggle';

export default function AppShell({ subtitle, backTo, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, activeFolder, switchRole, logout } = useApp();

  const navItems = [
    { path: '/escaner', label: 'Escáner', icon: 'document_scanner' },
    { path: '/formulario', label: 'Formulario', icon: 'assignment' },
    { path: '/carpetas', label: 'Mis Carpetas', icon: 'folder_open' },
  ];

  const handleRoleSwitch = (e) => {
    const nextRole = e.target.value;
    if (nextRole === 'logout') {
      logout();
      navigate('/');
      return;
    }
    switchRole(nextRole);
    if (nextRole === 'admin') navigate('/admin');
    else if (nextRole === 'dev') navigate('/dev');
    else navigate('/escaner');
  };

  return (
    <div className="min-h-screen flex flex-col max-w-5xl mx-auto bg-surface">
      {/* Top App Header */}
      <header className="sticky top-0 z-20 bg-secondary text-on-secondary px-lg py-md border-b border-outline-variant">
        <div className="flex items-center justify-between gap-md">
          <div className="flex items-center gap-sm min-w-0">
            {backTo ? (
              <Link
                to={backTo}
                aria-label="Volver"
                className="w-xl h-xl rounded bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 flex items-center justify-center shrink-0 text-on-secondary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            ) : (
              <div className="w-xl h-xl rounded bg-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-primary text-title-md" aria-hidden="true">
                  qr_code_scanner
                </span>
              </div>
            )}
            <div className="min-w-0">
              <h1 className="font-headline text-title-md text-on-secondary leading-tight truncate">
                ComercioScan AI
              </h1>
              <p className="font-body text-body-sm text-secondary-container truncate">
                {subtitle} · <span className="font-medium text-on-secondary">{activeFolder?.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-sm shrink-0">
            {/* GPS Active Pill */}
            <span
              role="status"
              title={state.user.coords}
              className="hidden sm:inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0"
            >
              <span className="inline-block w-sm h-sm rounded-full bg-tertiary" aria-hidden="true" />
              <span className="tabular-nums">GPS Activo</span>
            </span>

            <ThemeToggle variant="header" />

            {/* Selector rápido de vista / rol */}
            <select
              aria-label="Cambiar vista o rol"
              value={state.user.role}
              onChange={handleRoleSwitch}
              className="px-sm py-xs rounded bg-surface-container-lowest/10 border border-outline-variant/30 text-on-secondary font-label text-label-sm focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            >
              <option value="usuario" className="text-on-surface bg-surface-container-lowest">
                Rol: Usuario
              </option>
              <option value="admin" className="text-on-surface bg-surface-container-lowest">
                Rol: Administrador
              </option>
              <option value="dev" className="text-on-surface bg-surface-container-lowest">
                Rol: Desarrollador
              </option>
              <option value="logout" className="text-error bg-surface-container-lowest">
                Cerrar Sesión
              </option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-lg p-lg pb-3xl">{children}</main>

      {/* Bottom App Navigation Bar (Rol Usuario) */}
      <nav
        aria-label="Navegación principal"
        className="fixed bottom-0 left-0 right-0 z-30 bg-surface-container-lowest border-t border-outline-variant"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-3 h-3xl items-center">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === '/escaner' && location.pathname === '/fotos');
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-xs font-label text-label-sm transition-colors duration-state-change ${
                  isActive
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-title-lg"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
