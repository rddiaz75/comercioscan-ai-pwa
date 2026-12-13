import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { generateExpedientePdf } from '../utils/pdfGenerator';

export default function FoldersPdfPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    state,
    activeFolder,
    setActiveFolderId,
    createFolder,
    markFolderPdfReady,
  } = useApp();

  const initialTab = searchParams.get('tab') === 'pdf' ? 'pdf' : 'carpetas';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRif, setNewRif] = useState('');
  const [exportMessage, setExportMessage] = useState('');

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'pdf' || paramTab === 'carpetas') {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const filteredFolders = state.folders.filter((f) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return f.name.toLowerCase().includes(q) || f.rif.toLowerCase().includes(q);
  });

  const handleOpenPdf = (folderId) => {
    setActiveFolderId(folderId);
    setExportMessage('');
    switchTab('pdf');
  };

  const handleCreateFolder = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newRif.trim()) return;
    createFolder(newName, newRif);
    setNewName('');
    setNewRif('');
    setShowNewModal(false);
  };

  const handleDownloadPdf = () => {
    const filename = generateExpedientePdf(activeFolder);
    markFolderPdfReady(activeFolder.id);
    setExportMessage(`PDF "${filename}" guardado y descargado en la carpeta del comercio.`);
  };

  const totalPhotos =
    (activeFolder.photos?.fachada?.length || 0) +
    (activeFolder.photos?.interior?.length || 0) +
    (activeFolder.photos?.inventario?.length || 0);

  const cleanRif = (activeFolder.rif || 'SIN_RIF').replace(/[^A-Za-z0-9]/g, '');

  return (
    <AppShell subtitle="Carpetas por Comercio y PDF">
      {/* Mode Selector */}
      <div className="w-full">
        <div
          role="tablist"
          aria-label="Gestión de expedientes"
          className="grid grid-cols-2 gap-xs p-xs rounded bg-surface-container-low border border-outline-variant"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'carpetas'}
            onClick={() => switchTab('carpetas')}
            className={`px-md py-sm rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
              activeTab === 'carpetas'
                ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Mis Carpetas
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'pdf'}
            onClick={() => switchTab('pdf')}
            className={`px-md py-sm rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
              activeTab === 'pdf'
                ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Vista Previa PDF
          </button>
        </div>

        {/* PANEL 1: EXPLORADOR DE CARPETAS */}
        {activeTab === 'carpetas' ? (
          <div className="mt-lg flex flex-col gap-lg">
            <div className="flex flex-col sm:flex-row gap-md items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <span
                  className="material-symbols-outlined text-outline text-title-md absolute left-md top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por comercio o RIF..."
                  aria-label="Buscar carpeta por comercio o RIF"
                  className="w-full pl-2xl pr-md py-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  create_new_folder
                </span>
                <span>Nueva Carpeta</span>
              </button>
            </div>

            <section
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md"
              aria-label="Carpetas de comercios"
            >
              {filteredFolders.map((folder) => {
                const isSelected = folder.id === activeFolder.id;
                const folderPhotos =
                  (folder.photos?.fachada?.length || 0) +
                  (folder.photos?.interior?.length || 0) +
                  (folder.photos?.inventario?.length || 0);
                const isReady = folder.status === 'PDF Listo' || folder.status === 'Exportado';

                return (
                  <article
                    key={folder.id}
                    onClick={() => setActiveFolderId(folder.id)}
                    className={`cursor-pointer bg-surface-container-lowest rounded-md p-lg flex flex-col gap-md shadow-sm transition-colors ${
                      isSelected ? 'border-2 border-primary' : 'border border-outline-variant'
                    }`}
                  >
                    <header className="flex items-start justify-between gap-sm">
                      <div className="flex items-start gap-sm min-w-0">
                        <div
                          className={`w-2xl h-2xl rounded flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-primary-container text-primary'
                              : 'bg-surface-container-low text-secondary'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-title-lg"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            folder
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-title text-title-md text-on-surface leading-snug">
                            {folder.name}
                          </h2>
                          <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                            {folder.rif}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm shrink-0 ${
                          isReady
                            ? 'bg-tertiary-container text-on-tertiary-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-body-md"
                          style={isReady ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          {isReady ? 'verified' : 'pending'}
                        </span>
                        <span>{folder.status}</span>
                      </span>
                    </header>

                    <div className="grid grid-cols-2 gap-sm pt-sm border-t border-outline-variant">
                      <div>
                        <span className="font-label text-label-sm text-on-surface-variant block">
                          Documentos
                        </span>
                        <span className="font-body text-body-md text-on-surface font-medium tabular-nums">
                          {folder.documents.length} archivos
                        </span>
                      </div>
                      <div>
                        <span className="font-label text-label-sm text-on-surface-variant block">
                          Fotos del local
                        </span>
                        <span className="font-body text-body-md text-on-surface font-medium tabular-nums">
                          {folderPhotos} fotos
                        </span>
                      </div>
                    </div>

                    <footer className="flex items-center justify-between gap-sm pt-sm border-t border-outline-variant">
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {folder.updatedAt}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenPdf(folder.id);
                        }}
                        className={`inline-flex items-center gap-xs px-md py-xs rounded-sm font-label text-label-md transition-colors duration-state-change ${
                          isSelected
                            ? 'bg-primary text-on-primary hover:bg-on-primary-container'
                            : 'bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          picture_as_pdf
                        </span>
                        <span>Ver PDF</span>
                      </button>
                    </footer>
                  </article>
                );
              })}
            </section>
          </div>
        ) : (
          /* PANEL 2: VISTA PREVIA PDF CONSOLIDADO */
          <div className="mt-lg flex flex-col gap-lg">
            <div className="bg-surface-container-low border border-outline-variant rounded-md p-md flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div className="flex items-center gap-sm">
                <span
                  className="material-symbols-outlined text-primary text-title-lg"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  folder_open
                </span>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Carpeta de destino</p>
                  <p className="font-title text-title-md text-on-surface">
                    {activeFolder.name} ({activeFolder.rif})
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm self-start sm:self-center">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  picture_as_pdf
                </span>
                <span>Expediente_{cleanRif}.pdf</span>
              </span>
            </div>

            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg sm:p-xl flex flex-col gap-lg shadow-sm">
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-md pb-md border-b border-outline-variant">
                <div>
                  <p className="font-label text-label-sm text-primary uppercase">
                    Reporte Consolidado · ComercioScan AI
                  </p>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    {activeFolder.name}
                  </h2>
                  <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                    RIF: {activeFolder.rif} · {new Date().toLocaleDateString('es-VE')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm self-start">
                  <span
                    className="material-symbols-outlined text-body-md"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  <span>Verificado IA</span>
                </span>
              </header>

              <section className="flex flex-col gap-sm">
                <h3 className="font-title text-title-md text-on-surface">
                  1. Identidad, Contacto y Ubicación
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md bg-surface-container-low rounded p-md">
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">
                      Representante Legal
                    </dt>
                    <dd className="font-body text-body-md text-on-surface font-medium">
                      {activeFolder.formData.cedula}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">
                      Teléfono y Pago Móvil
                    </dt>
                    <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                      {activeFolder.formData.telefono}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">Cuenta Bancaria</dt>
                    <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                      {activeFolder.formData.cuenta}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">
                      Georreferencia GPS
                    </dt>
                    <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                      {activeFolder.formData.gps}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="flex flex-col gap-sm">
                <h3 className="font-title text-title-md text-on-surface">
                  2. Documentos Digitalizados ({activeFolder.documents.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-sm">
                  {activeFolder.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs"
                    >
                      <span
                        className="material-symbols-outlined text-primary text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        {doc.icon}
                      </span>
                      <span className="font-label text-label-sm text-on-surface truncate">
                        {doc.name}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-sm">
                <div className="flex items-center justify-between gap-sm">
                  <h3 className="font-title text-title-md text-on-surface">
                    3. Anexo Fotográfico del Local ({totalPhotos} fotos)
                  </h3>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    3 categorías incluidas
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                  {[
                    { key: 'fachada', label: 'Fachada' },
                    { key: 'interior', label: 'Interior' },
                    { key: 'inventario', label: 'Inventario' },
                  ].map((cat) => {
                    const list = activeFolder.photos[cat.key] || [];
                    const thumb = list[0]?.url;
                    return (
                      <figure
                        key={cat.key}
                        className="rounded overflow-hidden border border-outline-variant bg-surface-container-low"
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={`Foto de ${cat.label}`}
                            className="w-full aspect-video object-cover"
                          />
                        ) : (
                          <div className="w-full aspect-video flex items-center justify-center text-outline font-body text-body-sm">
                            Sin fotos
                          </div>
                        )}
                        <figcaption className="px-sm py-xs flex items-center justify-between gap-xs">
                          <span className="font-label text-label-sm text-on-surface">{cat.label}</span>
                          <span className="font-label text-label-sm text-tertiary tabular-nums">
                            {list.length} foto(s)
                          </span>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </section>
            </article>

            {exportMessage && (
              <div
                role="status"
                className="p-md rounded-md bg-tertiary-container text-on-tertiary-container border border-tertiary flex items-center gap-sm"
              >
                <span
                  className="material-symbols-outlined text-title-lg"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span className="font-label text-label-md">{exportMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Guardar y Descargar PDF en Carpeta</span>
            </button>
          </div>
        )}
      </div>

      {/* Modal: Nueva Carpeta */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-scrim/60 flex items-center justify-center p-lg">
          <form
            onSubmit={handleCreateFolder}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-lg shadow-xl flex flex-col gap-md"
          >
            <h2 className="font-title text-title-md text-on-surface">Nueva Carpeta de Comercio</h2>
            <div className="flex flex-col gap-xs">
              <label htmlFor="new-folder-name" className="font-label text-label-sm text-on-surface-variant">
                Razón Social / Nombre del Comercio
              </label>
              <input
                id="new-folder-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Comercial El Sol C.A."
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-xs">
              <label htmlFor="new-folder-rif" className="font-label text-label-sm text-on-surface-variant">
                Número de RIF
              </label>
              <input
                id="new-folder-rif"
                type="text"
                required
                value={newRif}
                onChange={(e) => setNewRif(e.target.value)}
                placeholder="J-40998877-1"
                className="w-full px-md py-sm rounded bg-surface border border-outline-variant font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex gap-sm justify-end pt-sm">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-md py-sm rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
              >
                Crear Carpeta
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
