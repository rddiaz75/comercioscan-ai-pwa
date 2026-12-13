import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

function formatDuration(startMs, endMs) {
  const diffSec = Math.max(0, Math.floor(((endMs || Date.now()) - startMs) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function SystemAuditSection() {
  const { state } = useApp();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const logs = state.auditLogs || [];

  return (
    <section
      id="auditoria-sistema"
      className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
    >
      <header className="px-lg py-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-md">
        <div>
          <h2 className="font-title text-title-md text-on-surface">
            Auditoría del Sistema (Sesiones y Actividad)
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Registro en tiempo real de quién ingresó, tiempo de permanencia y acciones realizadas.
          </p>
        </div>
        <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
          <span className="inline-block w-sm h-sm rounded-full bg-tertiary" aria-hidden="true" />
          <span>{logs.length} sesiones registradas</span>
        </span>
      </header>

      <div className="divide-y divide-outline-variant">
        {logs.map((entry) => {
          const isOnline = entry.status === 'En línea';
          const loginTimeStr = new Date(entry.loginTimestamp).toLocaleTimeString('es-VE', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
          const durationStr = formatDuration(
            entry.loginTimestamp,
            isOnline ? now : entry.logoutTimestamp
          );

          return (
            <article key={entry.id} className="p-lg flex flex-col gap-sm">
              <div className="flex flex-wrap items-center justify-between gap-sm">
                <div className="flex items-center gap-sm min-w-0">
                  <div className="w-xl h-xl rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-sm shrink-0">
                    {entry.userName
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-on-surface truncate">
                      {entry.userName}{' '}
                      <span className="font-mono text-body-sm text-on-surface-variant font-normal">
                        ({entry.userEmail})
                      </span>
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Rol: <strong className="text-on-surface uppercase">{entry.userRole}</strong> ·
                      Entrada: <span className="font-mono tabular-nums">{loginTimeStr}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-sm shrink-0">
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-surface-container-low border border-outline-variant font-mono text-mono-md text-on-surface tabular-nums">
                    <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                      schedule
                    </span>
                    <span>{durationStr}</span>
                  </span>
                  <span
                    className={`px-sm py-xs rounded-full font-label text-label-sm ${
                      isOnline
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {entry.status}
                  </span>
                </div>
              </div>

              <ul className="pl-md border-l-2 border-outline-variant flex flex-col gap-xs mt-xs">
                {entry.actions.map((act, idx) => (
                  <li key={idx} className="flex items-baseline gap-sm font-body text-body-sm">
                    <span className="font-mono text-label-sm text-on-surface-variant tabular-nums shrink-0">
                      {act.time}
                    </span>
                    <span className="text-on-surface">{act.detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
