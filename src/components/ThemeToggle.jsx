import React from 'react';
import { useApp } from '../context/AppContext';

export default function ThemeToggle({ variant = 'header' }) {
  const { state, toggleTheme, themeTransition } = useApp();
  const isDark = state.theme === 'dark';

  const baseClass =
    variant === 'floating'
      ? 'inline-flex items-center gap-xs px-md py-xs rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface shadow-sm hover:bg-surface-container-low'
      : 'inline-flex items-center justify-center w-xl h-xl rounded bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 text-on-secondary border border-outline-variant/30';

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    toggleTheme({ x, y });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={themeTransition.active}
      aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      className={`${baseClass} transition-colors duration-state-change shrink-0`}
    >
      <span
        className="material-symbols-outlined text-title-md"
        style={{ fontVariationSettings: "'FILL' 1" }}
        aria-hidden="true"
      >
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
      {variant === 'floating' && (
        <span className="font-label text-label-sm">
          {isDark ? 'Tema Claro' : 'Tema Oscuro'}
        </span>
      )}
    </button>
  );
}
