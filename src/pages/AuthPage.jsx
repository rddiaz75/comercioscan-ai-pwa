import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ROLE_HELPERS = {
  usuario: 'Capturador en campo: escaneo de documentos, fotos de locales y carpetas PDF.',
  admin: 'Supervisor de registros: auditoría de comercios, mapa GPS y gestión de usuarios.',
  dev: 'Desarrollador: constructor de campos, reglas OCR/Visión IA y logs de API.',
};

export default function AuthPage() {
  const navigate = useNavigate();
  const { state, login, refreshGps } = useApp();

  const [authTab, setAuthTab] = useState('register'); // 'register' | 'login'
  const [role, setRole] = useState('usuario'); // 'usuario' | 'admin' | 'dev'
  const [name, setName] = useState(state.user.name || 'Carlos Eduardo Mendoza');
  const [email, setEmail] = useState(state.user.email || 'cmendoza@comercioscan.ai');
  const [devCode, setDevCode] = useState('DEV-AUTH-2026');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);

  const [showGpsModal, setShowGpsModal] = useState(false);
  const [chkPrivacy, setChkPrivacy] = useState(true);
  const [gpsStatus, setGpsStatus] = useState('Listo');
  const [errorMsg, setErrorMsg] = useState('');

  const navigateByRole = (targetRole) => {
    if (targetRole === 'admin') navigate('/admin');
    else if (targetRole === 'dev') navigate('/dev');
    else navigate('/escaner');
  };

  const handleOpenGpsModal = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (role === 'dev' && !devCode.trim()) {
      setErrorMsg('Ingresa el código de autorización para Desarrollador.');
      return;
    }
    setGpsStatus('Detectando...');
    refreshGps();
    setTimeout(() => setGpsStatus('Listo'), 400);
    setShowGpsModal(true);
  };

  const handleAcceptGpsAndContinue = () => {
    if (!chkPrivacy) {
      setErrorMsg('Debes aceptar las Políticas de Privacidad y el acceso GPS para continuar.');
      return;
    }
    login({
      name: name.trim() || 'Carlos Eduardo Mendoza',
      email: email.trim() || 'cmendoza@comercioscan.ai',
      role,
      gpsAuthorized: true,
    });
    navigateByRole(role);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    login({
      name: name.trim() || 'Carlos Eduardo Mendoza',
      email: email.trim() || 'cmendoza@comercioscan.ai',
      role,
      gpsAuthorized: true,
    });
    navigateByRole(role);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-lg bg-surface">
      <main className="w-full max-w-md flex flex-col gap-lg">
        {/* Brand Header */}
        <header className="flex flex-col items-center text-center gap-sm">
          <div className="w-2xl h-2xl rounded-md bg-secondary text-on-secondary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
              qr_code_scanner
            </span>
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">ComercioScan AI</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Captura documental y auditoría comercial en campo
            </p>
          </div>
        </header>

        {/* Auth Card */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg sm:p-xl shadow-sm flex flex-col gap-lg">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Modo de acceso"
            className="grid grid-cols-2 gap-xs p-xs rounded bg-surface-container-low border border-outline-variant"
          >
            <button
              role="tab"
              type="button"
              aria-selected={authTab === 'register'}
              onClick={() => setAuthTab('register')}
              className={`px-md py-sm rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
                authTab === 'register'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Registro
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={authTab === 'login'}
              onClick={() => setAuthTab('login')}
              className={`px-md py-sm rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
                authTab === 'login'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Iniciar Sesión
            </button>
          </div>

          {/* Role Selector (shared for both Register and Login demo) */}
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Selecciona tu rol
            </span>
            <div className="grid grid-cols-3 gap-xs" role="radiogroup" aria-label="Rol de acceso">
              {[
                { id: 'usuario', label: 'Usuario' },
                { id: 'admin', label: 'Administrador' },
                { id: 'dev', label: 'Desarrollador' },
              ].map((item) => {
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`px-sm py-sm rounded-sm font-label text-label-sm text-center transition-colors duration-state-change ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{ROLE_HELPERS[role]}</p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-sm rounded bg-error-container text-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </div>
          )}

          {authTab === 'register' ? (
            <form onSubmit={handleOpenGpsModal} className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <label htmlFor="reg-name" className="font-label text-label-sm text-on-surface-variant">
                  Nombre y Apellido
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label htmlFor="reg-email" className="font-label text-label-sm text-on-surface-variant">
                  Correo Corporativo
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {role === 'dev' && (
                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="reg-dev-code"
                    className="font-label text-label-sm text-on-surface-variant"
                  >
                    Código de Autorización (Desarrollador)
                  </label>
                  <input
                    id="reg-dev-code"
                    type="text"
                    value={devCode}
                    onChange={(e) => setDevCode(e.target.value)}
                    placeholder="DEV-AUTH-2026"
                    className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              <div className="flex flex-col gap-xs">
                <label htmlFor="reg-pass" className="font-label text-label-sm text-on-surface-variant">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="reg-pass"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-md py-sm pr-2xl rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Mostrar contraseña"
                    className="absolute right-sm top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-xs"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showPass ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-sm w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  location_on
                </span>
                <span>Continuar y Activar GPS</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <label htmlFor="login-email" className="font-label text-label-sm text-on-surface-variant">
                  Correo Corporativo
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <label htmlFor="login-pass" className="font-label text-label-sm text-on-surface-variant">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => setErrorMsg('Se envió un enlace de recuperación a tu correo corporativo.')}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    ¿Olvidaste tu clave?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-md py-sm pr-2xl rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Mostrar contraseña"
                    className="absolute right-sm top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-xs"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showPass ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-sm w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
              >
                <span>Ingresar a ComercioScan AI</span>
              </button>
            </form>
          )}
        </section>

        {/* Mandatory GPS & Privacy Compliance Modal */}
        {showGpsModal && (
          <div className="fixed inset-0 z-50 bg-scrim/60 flex items-center justify-center p-lg">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="gps-modal-title"
              className="w-full max-w-md bg-surface-container-lowest border-2 border-primary rounded-lg p-lg shadow-xl flex flex-col gap-md"
            >
              <header className="flex items-start justify-between gap-md">
                <div className="flex items-center gap-sm">
                  <div className="w-xl h-xl rounded-full bg-tertiary-container text-tertiary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-title-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      my_location
                    </span>
                  </div>
                  <div>
                    <h2 id="gps-modal-title" className="font-title text-title-md text-on-surface">
                      Ubicación GPS y Privacidad
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Requisito obligatorio de registro
                    </p>
                  </div>
                </div>
                <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                  Obligatorio
                </span>
              </header>

              <p className="font-body text-body-md text-on-surface text-pretty">
                ComercioScan AI solicita acceso a la ubicación GPS del dispositivo para georreferenciar
                cada local escaneado, sus documentos legales y las fotos de inspección.
              </p>

              <div className="bg-surface-container-low border border-outline-variant rounded p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-tertiary text-title-md" aria-hidden="true">
                    satellite_alt
                  </span>
                  <div>
                    <p className="font-label text-label-sm text-on-surface">Georreferencia de dispositivo</p>
                    <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      {state.user.coords}
                    </p>
                  </div>
                </div>
                <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                  {gpsStatus}
                </span>
              </div>

              <label className="flex items-start gap-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={chkPrivacy}
                  onChange={(e) => setChkPrivacy(e.target.checked)}
                  className="mt-xs rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span className="font-body text-body-sm text-on-surface text-pretty">
                  Autorizo el acceso al GPS y acepto las{' '}
                  <span className="text-primary font-medium underline">Políticas de Privacidad</span> y{' '}
                  <span className="text-primary font-medium underline">Términos de Uso</span>.
                </span>
              </label>

              <div className="flex gap-sm">
                <button
                  type="button"
                  onClick={() => setShowGpsModal(false)}
                  className="px-md py-md rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container transition-colors duration-state-change"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleAcceptGpsAndContinue}
                  className="flex-1 inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    verified_user
                  </span>
                  <span>Aceptar y Continuar</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
