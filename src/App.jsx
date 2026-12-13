import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import AuthPage from './pages/AuthPage';
import ScannerPage from './pages/ScannerPage';
import StorePhotosPage from './pages/StorePhotosPage';
import StructuredFormPage from './pages/StructuredFormPage';
import FoldersPdfPage from './pages/FoldersPdfPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import DevConsolePage from './pages/DevConsolePage';

function ThemeTransitionOverlay() {
  const { themeTransition } = useApp();
  if (!themeTransition.active) return null;

  const isToDark = themeTransition.targetTheme === 'dark';
  const gradient = isToDark
    ? 'radial-gradient(circle, rgba(11, 17, 32, 0.72) 0%, rgba(30, 41, 59, 0.45) 45%, rgba(29, 78, 216, 0.16) 75%, rgba(11, 17, 32, 0) 100%)'
    : 'radial-gradient(circle, rgba(248, 250, 252, 0.78) 0%, rgba(239, 246, 255, 0.50) 45%, rgba(59, 130, 246, 0.14) 75%, rgba(248, 250, 252, 0) 100%)';

  const originX = themeTransition.origin?.x ?? '50%';
  const originY = themeTransition.origin?.y ?? '50%';

  return (
    <div
      key={themeTransition.key}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden"
    >
      <div
        className="absolute w-[140vmax] h-[140vmax] rounded-full animate-theme-radial"
        style={{
          left: typeof originX === 'number' ? `${originX}px` : originX,
          top: typeof originY === 'number' ? `${originY}px` : originY,
          background: gradient,
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ThemeTransitionOverlay />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route path="/escaner" element={<ScannerPage />} />
          <Route path="/fotos" element={<StorePhotosPage />} />
          <Route path="/formulario" element={<StructuredFormPage />} />
          <Route path="/carpetas" element={<FoldersPdfPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/dev" element={<DevConsolePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
