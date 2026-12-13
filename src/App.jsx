import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import AuthPage from './pages/AuthPage';
import ScannerPage from './pages/ScannerPage';
import StorePhotosPage from './pages/StorePhotosPage';
import StructuredFormPage from './pages/StructuredFormPage';
import FoldersPdfPage from './pages/FoldersPdfPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import DevConsolePage from './pages/DevConsolePage';

export default function App() {
  return (
    <AppProvider>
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
