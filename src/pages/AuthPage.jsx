import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ThemeToggle from '../components/ThemeToggle';

const ROLE_HELPERS = {
  usuario: 'Capturador en campo: escaneo de documentos, fotos de locales y carpetas PDF.',
  admin: 'Supervisor de registros: auditoría de comercios, mapa GPS y gestión de usuarios.',
  dev: 'Desarrollador: constructor de campos, reglas OCR/Visión IA y logs de API.',
};

const DEV_ACCOUNT = {
  email: 'diazo.robertod@gmail.com',
  password: 'Rddo313..',
  name: 'Roberto Díaz',
};

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, refreshGps } = useApp();

  const [role, setRole] = useState('usuario'); // 'usuario' | 'admin' | 'dev'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const navigateByRole = (targetRole) => {
    if (targetRole === 'admin') navigate('/admin');
    else if (targetRole === 'dev') navigate('/dev');
    else navigate('/escaner');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Ingresa tu correo corporativo y contraseña.');
      return;
    }

    // Validación de cuenta Desarrollador solicitada
    if (cleanEmail === DEV_ACCOUNT.email || role === 'dev') {
      if (cleanEmail !== DEV_ACCOUNT.email || password !== DEV_ACCOUNT.password) {
        setErrorMsg('Credenciales inválidas para la cuenta de Desarrollador.');
        return;
      }
      refreshGps();
      login({
        name: DEV_ACCOUNT.name,
        email: DEV_ACCOUNT.email,
        role: 'dev',
        gpsAuthorized: true,
      });
      navigate('/dev');
      return;
    }

    refreshGps();
    const displayName =
      cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ||
      'Usuario ComercioScan';

    login({
      name: displayName,
      email: cleanEmail,
      role,
      gpsAuthorized: true,
    });
    navigateByRole(role);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-lg bg-surface relative">
      {/* Theme Toggle */}
      <div className="fixed top-lg right-lg z-30">
        <ThemeToggle variant="floating" />
      </div>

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

        {/* Login Card */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg sm:p-xl shadow-sm flex flex-col gap-lg">
          <div className="border-b border-outline-variant pb-sm">
            <h2 className="font-title text-title-md text-on-surface">Iniciar Sesión</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Ingresa con tus credenciales autorizadas
            </p>
          </div>

          {/* Role Selector */}
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Perfil de acceso
            </span>
            <div className="grid grid-cols-3 gap-xs" role="radiogroup" aria-label="Perfil de acceso">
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
                    onClick={() => {
                      setRole(item.id);
                      setErrorMsg('');
                    }}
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

          <form onSubmit={handleLoginSubmit} className="flex flex-col gap-md">
            <div className="flex flex-col gap-xs">
              <label htmlFor="login-email" className="font-label text-label-sm text-on-surface-variant">
                Correo Electrónico
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'dev' ? 'diazo.robertod@gmail.com' : 'usuario@comercioscan.ai'}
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
                  onClick={() =>
                    setErrorMsg('Contacta al administrador para restablecer tu contraseña.')
                  }
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  ¿Olvidaste tu clave?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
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
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                login
              </span>
              <span>Ingresar a ComercioScan AI</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
