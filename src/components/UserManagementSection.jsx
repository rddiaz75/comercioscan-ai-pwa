import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function UserManagementSection({ allowDevRole = false }) {
  const { state, addUser } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('usuario');
  const [errorMsg, setErrorMsg] = useState('');

  const users = state.users || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !email.trim() || !password) {
      setErrorMsg('Completa todos los campos.');
      return;
    }
    const exists = users.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      setErrorMsg('Ya existe un usuario con ese correo electrónico.');
      return;
    }
    addUser({ name, email, password, role });
    setName('');
    setEmail('');
    setPassword('');
    setRole('usuario');
    setShowModal(false);
  };

  return (
    <section
      id="usuarios"
      className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
    >
      <header className="px-lg py-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-md">
        <div className="flex items-center gap-sm">
          <h2 className="font-title text-title-md text-on-surface">
            Gestión de Capturadores y Usuarios
          </h2>
          <span className="px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
            {users.length} registrados
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-xs px-md py-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            person_add
          </span>
          <span>Agregar Usuario</span>
        </button>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">Usuario</th>
              <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">Correo</th>
              <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">Rol</th>
              <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">Capturas</th>
              <th className="px-lg py-sm font-label text-label-sm text-on-surface-variant">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-lg py-md font-body text-body-md text-on-surface font-medium">
                  {u.name}
                </td>
                <td className="px-lg py-md font-mono text-mono-md text-on-surface-variant">
                  {u.email}
                </td>
                <td className="px-lg py-md font-body text-body-sm text-on-surface-variant">
                  {u.roleLabel || u.role}
                </td>
                <td className="px-lg py-md font-mono text-mono-md text-on-surface tabular-nums">
                  {u.capturesToday ?? 0}
                </td>
                <td className="px-lg py-md">
                  <span
                    className={`px-sm py-xs rounded-full font-label text-label-sm ${
                      u.status === 'Activo'
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-scrim/60 flex items-center justify-center p-lg">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-lg shadow-xl flex flex-col gap-md"
          >
            <h3 className="font-title text-title-md text-on-surface">Agregar Nuevo Usuario</h3>
            {errorMsg && (
              <div className="p-sm rounded bg-error-container text-on-error-container font-body text-body-sm">
                {errorMsg}
              </div>
            )}
            <div className="flex flex-col gap-xs">
              <label htmlFor="usr-name" className="font-label text-label-sm text-on-surface-variant">
                Nombre Completo
              </label>
              <input
                id="usr-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Elena Vargas"
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-xs">
              <label htmlFor="usr-email" className="font-label text-label-sm text-on-surface-variant">
                Correo Electrónico
              </label>
              <input
                id="usr-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@comercioscan.ai"
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-xs">
              <label htmlFor="usr-pass" className="font-label text-label-sm text-on-surface-variant">
                Contraseña
              </label>
              <input
                id="usr-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-xs">
              <label htmlFor="usr-role" className="font-label text-label-sm text-on-surface-variant">
                Rol Asignado
              </label>
              <select
                id="usr-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="usuario">Usuario (Capturador en campo)</option>
                <option value="admin">Administrador (Supervisor)</option>
                {allowDevRole && <option value="dev">Desarrollador</option>}
              </select>
            </div>
            <div className="flex gap-sm justify-end pt-sm">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-md py-sm rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
              >
                Crear Usuario
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
