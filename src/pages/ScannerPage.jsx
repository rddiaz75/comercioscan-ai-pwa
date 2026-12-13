import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { SAMPLE_IMAGES, useApp } from '../context/AppContext';

const DOC_CATEGORIES = [
  { id: 'cedula', label: 'Cédula', icon: 'badge' },
  { id: 'rif', label: 'RIF', icon: 'description' },
  { id: 'acta', label: 'Acta Constitutiva', icon: 'gavel' },
  { id: 'pago', label: 'Contacto / Pago', icon: 'account_balance' },
];

export default function ScannerPage() {
  const navigate = useNavigate();
  const { activeFolder, addDocumentToActive, clearDocumentsFromActive } = useApp();
  const fileInputRef = useRef(null);
  const carouselRef = useRef(null);

  const [mainTab, setMainTab] = useState('docs'); // 'docs' | 'local'
  const [selectedDocType, setSelectedDocType] = useState('cedula');
  const [activeDocIndex, setActiveDocIndex] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [scanToast, setScanToast] = useState('');

  const docs = activeFolder.documents || [];

  const totalPhotos =
    (activeFolder.photos?.fachada?.length || 0) +
    (activeFolder.photos?.interior?.length || 0) +
    (activeFolder.photos?.inventario?.length || 0);

  // Mantener índice válido cuando cambia el lote
  useEffect(() => {
    if (docs.length === 0) {
      setActiveDocIndex(0);
    } else if (activeDocIndex >= docs.length) {
      setActiveDocIndex(docs.length - 1);
    }
  }, [docs.length, activeDocIndex]);

  // Sincronizar sub-tab de tipo con el documento visible en el visor
  useEffect(() => {
    const current = docs[activeDocIndex];
    if (current?.type) {
      setSelectedDocType(current.type);
    }
  }, [activeDocIndex, docs]);

  const scrollToDoc = (index) => {
    if (!carouselRef.current || docs.length === 0) return;
    const bounded = Math.max(0, Math.min(index, docs.length - 1));
    setActiveDocIndex(bounded);
    const width = carouselRef.current.clientWidth;
    carouselRef.current.scrollTo({
      left: bounded * width,
      behavior: 'smooth',
    });
  };

  const handleCarouselScroll = () => {
    if (!carouselRef.current || docs.length === 0) return;
    const { scrollLeft, clientWidth } = carouselRef.current;
    if (clientWidth === 0) return;
    const idx = Math.round(scrollLeft / clientWidth);
    if (idx !== activeDocIndex && idx >= 0 && idx < docs.length) {
      setActiveDocIndex(idx);
    }
  };

  const triggerSimulatedCapture = () => {
    setIsScanning(true);
    setScanToast('');
    setTimeout(() => {
      const cat = DOC_CATEGORIES.find((c) => c.id === selectedDocType) || DOC_CATEGORIES[0];
      const newDoc = {
        id: `doc-${Date.now()}`,
        type: cat.id,
        name: `captura_${cat.id}_${docs.length + 1}.jpg`,
        label: `${cat.label} · 98%`,
        icon: cat.icon,
        previewUrl: SAMPLE_IMAGES.docsCamera,
        isPdf: false,
      };
      const nextIdx = docs.length;
      addDocumentToActive(newDoc);
      setIsScanning(false);
      setScanToast(`Documento "${newDoc.name}" clasificado y extraído por IA.`);
      setTimeout(() => scrollToDoc(nextIdx), 80);
    }, 650);
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve) => {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        resolve({ previewUrl: null, isPdf: true });
        return;
      }
      const reader = new FileReader();
      reader.onload = () =>
        resolve({
          previewUrl: typeof reader.result === 'string' ? reader.result : SAMPLE_IMAGES.docsCamera,
          isPdf: false,
        });
      reader.onerror = () => resolve({ previewUrl: SAMPLE_IMAGES.docsCamera, isPdf: false });
      reader.readAsDataURL(file);
    });

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsScanning(true);
    setScanToast('');

    const startIdx = docs.length;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const lower = file.name.toLowerCase();
      let type = 'rif';
      if (lower.includes('ced') || lower.includes('id')) type = 'cedula';
      else if (lower.includes('acta') || lower.includes('reg')) type = 'acta';
      else if (lower.includes('pag') || lower.includes('ban') || lower.includes('cta')) type = 'pago';
      const cat = DOC_CATEGORIES.find((c) => c.id === type) || DOC_CATEGORIES[1];

      const { previewUrl, isPdf } = await readFileAsDataUrl(file);
      addDocumentToActive({
        id: `doc-${Date.now()}-${i}`,
        type: cat.id,
        name: file.name,
        label: `${cat.label} · 97%`,
        icon: cat.icon,
        previewUrl,
        isPdf,
      });
    }

    setIsScanning(false);
    setScanToast(`${files.length} archivo(s) procesado(s) y mostrado(s) en el OCR en vivo.`);
    e.target.value = '';
    setTimeout(() => scrollToDoc(startIdx), 100);
  };

  const handleClearDocs = () => {
    clearDocumentsFromActive();
    setActiveDocIndex(0);
    setScanToast('Lote de documentos limpiado.');
  };

  const activeDoc = docs[activeDocIndex];

  return (
    <AppShell subtitle="Paso 1 de 2 · Escáner Inteligente">
      {/* Category Quick Selector */}
      <div className="w-full">
        <div
          role="tablist"
          aria-label="Categoría de captura"
          className="grid grid-cols-2 gap-xs p-xs rounded bg-surface-container-low border border-outline-variant"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mainTab === 'docs'}
            onClick={() => setMainTab('docs')}
            className={`px-md py-sm rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
              mainTab === 'docs'
                ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Documentos Legales
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mainTab === 'local'}
            onClick={() => setMainTab('local')}
            className={`px-md py-sm rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
              mainTab === 'local'
                ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Inspección de Local
          </button>
        </div>

        {scanToast && (
          <div
            role="status"
            className="mt-md p-sm px-md rounded bg-tertiary-container text-on-tertiary-container border border-tertiary flex items-center gap-sm font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
            <span>{scanToast}</span>
          </div>
        )}

        {/* PANEL 1: DOCUMENTOS LEGALES */}
        {mainTab === 'docs' ? (
          <div className="mt-lg grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            {/* Left: OCR en vivo (Visor uno a uno con scroll) & Controls */}
            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="relative rounded-lg overflow-hidden bg-secondary border border-outline-variant">
                {/* Scrollable 1-by-1 Document Viewer */}
                <div
                  ref={carouselRef}
                  onScroll={handleCarouselScroll}
                  className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
                  style={{ scrollbarWidth: 'thin' }}
                >
                  {docs.length > 0 ? (
                    docs.map((doc, idx) => {
                      const imgSrc = doc.previewUrl || SAMPLE_IMAGES.docsCamera;
                      const isPdfFile = doc.isPdf || doc.name.toLowerCase().endsWith('.pdf');
                      return (
                        <div
                          key={doc.id}
                          className="w-full shrink-0 snap-center relative aspect-video bg-secondary flex items-center justify-center"
                        >
                          {isPdfFile ? (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-sm p-lg bg-surface-container-low text-on-surface">
                              <span
                                className="material-symbols-outlined text-primary text-display-md"
                                aria-hidden="true"
                              >
                                picture_as_pdf
                              </span>
                              <p className="font-title text-title-md text-center truncate max-w-full">
                                {doc.name}
                              </p>
                              <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                                {doc.label} · PDF listo para OCR
                              </span>
                            </div>
                          ) : (
                            <img
                              src={imgSrc}
                              alt={`Vista OCR de ${doc.name}`}
                              className="w-full h-full object-cover"
                            />
                          )}

                          {/* Overlay nombre documento */}
                          <div className="absolute bottom-md left-md max-w-[65%]">
                            <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-secondary/90 text-on-secondary font-mono text-label-sm truncate max-w-full">
                              <span>
                                {idx + 1}/{docs.length} · {doc.name}
                              </span>
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="w-full shrink-0 aspect-video flex flex-col items-center justify-center gap-sm p-lg text-secondary-container">
                      <span className="material-symbols-outlined text-display-md" aria-hidden="true">
                        document_scanner
                      </span>
                      <p className="font-body text-body-md text-center">
                        Lote vacío. Captura o sube documentos para verlos en el OCR en vivo.
                      </p>
                    </div>
                  )}
                </div>

                {/* OCR Alignment Frame Overlay */}
                <div className="absolute inset-lg border-2 border-dashed border-on-primary/70 rounded pointer-events-none overflow-hidden">
                  {isScanning && (
                    <div className="w-full h-1 bg-tertiary shadow-[0_0_12px_#047857] animate-scan-line" />
                  )}
                </div>

                {/* Top Left OCR Pill */}
                <div className="absolute top-md left-md pointer-events-none">
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      center_focus_strong
                    </span>
                    <span>
                      {isScanning
                        ? 'Procesando OCR IA...'
                        : activeDoc
                          ? `OCR en vivo · ${activeDoc.label}`
                          : 'OCR en vivo · En espera'}
                    </span>
                  </span>
                </div>

                {/* Bottom Right Focus Pill */}
                <div className="absolute bottom-md right-md pointer-events-none">
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary text-on-tertiary font-label text-label-sm">
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>Enfoque óptimo</span>
                  </span>
                </div>

                {/* Prev / Next Arrows for 1-by-1 Navigation */}
                {docs.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => scrollToDoc(activeDocIndex - 1)}
                      disabled={activeDocIndex === 0}
                      aria-label="Documento anterior"
                      className="absolute left-sm top-1/2 -translate-y-1/2 w-xl h-xl rounded-full bg-secondary/80 text-on-secondary flex items-center justify-center hover:bg-secondary disabled:opacity-30 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        chevron_left
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToDoc(activeDocIndex + 1)}
                      disabled={activeDocIndex === docs.length - 1}
                      aria-label="Siguiente documento"
                      className="absolute right-sm top-1/2 -translate-y-1/2 w-xl h-xl rounded-full bg-secondary/80 text-on-secondary flex items-center justify-center hover:bg-secondary disabled:opacity-30 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        chevron_right
                      </span>
                    </button>
                  </>
                )}
              </div>

              {/* Paginador rápido de documentos */}
              {docs.length > 0 && (
                <div className="flex items-center justify-between gap-sm px-xs">
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    Mostrando documento {activeDocIndex + 1} de {docs.length} (desliza o usa las flechas)
                  </span>
                  <div className="flex items-center gap-xs">
                    {docs.map((d, idx) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => scrollToDoc(idx)}
                        aria-label={`Ver documento ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeDocIndex ? 'w-5 bg-primary' : 'w-2 bg-outline-variant'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Controles: Capturar, Subir varios, Limpiar */}
              <div className="grid grid-cols-3 gap-sm">
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={triggerSimulatedCapture}
                  className="inline-flex items-center justify-center gap-xs px-md py-md rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container disabled:opacity-60 transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>{isScanning ? 'Escaneando...' : 'Capturar'}</span>
                </button>

                <label
                  htmlFor="multi-file-input"
                  className="cursor-pointer inline-flex items-center justify-center gap-xs px-md py-md rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    upload_file
                  </span>
                  <span>Subir</span>
                </label>
                <input
                  ref={fileInputRef}
                  id="multi-file-input"
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.pdf,image/*"
                  onChange={handleFilesSelected}
                  className="sr-only"
                />

                <button
                  type="button"
                  onClick={handleClearDocs}
                  disabled={docs.length === 0}
                  className="inline-flex items-center justify-center gap-xs px-md py-md rounded bg-error-container text-on-error-container border border-error/20 font-label text-label-md hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete_sweep
                  </span>
                  <span>Limpiar</span>
                </button>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant">
                Puedes cargar múltiples archivos (JPG, PNG, PDF) o capturar en lote. Desliza en el
                visor para revisar cada documento uno a uno.
              </p>
            </section>

            {/* Right: AI Recognition Panel */}
            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <div className="flex items-center gap-sm">
                  <h2 className="font-headline text-title-md text-on-surface">Reconocimiento IA</h2>
                  <span
                    role="status"
                    className="inline-flex items-center justify-center min-w-xl h-xl px-sm rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums"
                  >
                    {docs.length}
                  </span>
                </div>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Clasificación automática
                </span>
              </div>

              {/* Batch Queue */}
              <div className="bg-surface-container-low border border-outline-variant rounded-md p-md flex flex-col gap-sm">
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Archivos cargados en este lote
                  </span>
                  <span className="inline-flex items-center gap-xs font-label text-label-sm text-tertiary">
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      auto_awesome
                    </span>
                    <span>Tipo detectado por IA</span>
                  </span>
                </div>
                <ul className="flex flex-col gap-xs max-h-48 overflow-y-auto">
                  {docs.map((doc, idx) => {
                    const isCurrent = idx === activeDocIndex;
                    return (
                      <li
                        key={doc.id}
                        className={`flex items-center justify-between gap-sm px-sm py-xs rounded-sm border transition-colors ${
                          isCurrent
                            ? 'bg-primary-container border-primary'
                            : 'bg-surface-container-lowest border-outline-variant'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => scrollToDoc(idx)}
                          className="flex items-center gap-sm text-left flex-1 min-w-0"
                        >
                          <span
                            className="material-symbols-outlined text-primary text-title-md shrink-0"
                            aria-hidden="true"
                          >
                            {doc.icon}
                          </span>
                          <span className="font-body text-body-sm text-on-surface truncate">
                            {doc.name}
                          </span>
                        </button>
                        <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                          {doc.label}
                        </span>
                      </li>
                    );
                  })}
                  {docs.length === 0 && (
                    <li className="text-body-sm text-on-surface-variant py-sm text-center">
                      No hay documentos en el lote. Usa Capturar o Subir.
                    </li>
                  )}
                </ul>
              </div>

              {/* Document Type Sub-tabs */}
              <div className="flex flex-wrap items-center gap-xs" role="group" aria-label="Documento detectado">
                {DOC_CATEGORIES.map((cat) => {
                  const active = selectedDocType === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedDocType(cat.id)}
                      className={`px-md py-xs rounded-full font-label text-label-sm transition-colors duration-state-change ${
                        active
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:text-on-surface'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Extracted Cards */}
              {selectedDocType === 'cedula' && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                  <header className="flex items-start justify-between gap-md">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">Cédula de Identidad</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        OCR automático · Confianza 99%
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                      <span>Extraído</span>
                    </span>
                  </header>
                  <dl className="grid grid-cols-2 gap-md pt-sm border-t border-outline-variant">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Representante</dt>
                      <dd className="font-body text-body-md text-on-surface font-medium">
                        {activeFolder.formData.cedula}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Vencimiento</dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">14/10/2029</dd>
                    </div>
                  </dl>
                </article>
              )}

              {selectedDocType === 'rif' && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                  <header className="flex items-start justify-between gap-md">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">Registro Fiscal (RIF)</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        OCR automático · Confianza 98%
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                      <span>Extraído</span>
                    </span>
                  </header>
                  <dl className="grid grid-cols-1 gap-md pt-sm border-t border-outline-variant">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Razón Social</dt>
                      <dd className="font-body text-body-md text-on-surface font-medium">
                        {activeFolder.formData.razon}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Número de RIF</dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                        {activeFolder.formData.rif}
                      </dd>
                    </div>
                  </dl>
                </article>
              )}

              {selectedDocType === 'acta' && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                  <header className="flex items-start justify-between gap-md">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">Acta Constitutiva</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        PDF 6 págs · Confianza 96%
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                      <span>Extraído</span>
                    </span>
                  </header>
                  <dl className="grid grid-cols-1 gap-md pt-sm border-t border-outline-variant">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">
                        Registro Mercantil
                      </dt>
                      <dd className="font-mono text-mono-md text-on-surface">
                        {activeFolder.formData.acta}
                      </dd>
                    </div>
                  </dl>
                </article>
              )}

              {selectedDocType === 'pago' && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                  <header className="flex items-start justify-between gap-md">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">
                        Datos de Contacto y Pago
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        OCR automático · Confianza 99%
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                      <span>Extraído</span>
                    </span>
                  </header>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-sm border-t border-outline-variant">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Teléfono</dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                        {activeFolder.formData.telefono}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Correo</dt>
                      <dd className="font-body text-body-md text-on-surface truncate">
                        {activeFolder.formData.correo}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-label text-label-sm text-on-surface-variant">
                        Cuenta Bancaria (20 dígitos)
                      </dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                        {activeFolder.formData.cuenta}
                      </dd>
                    </div>
                  </dl>
                </article>
              )}
            </section>
          </div>
        ) : (
          /* PANEL 2: INSPECCIÓN DE LOCAL (RESUMEN RÁPIDO) */
          <div className="mt-lg grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="relative rounded-lg overflow-hidden bg-secondary border border-outline-variant">
                <img
                  src={SAMPLE_IMAGES.fachada}
                  alt="Inspección visual de fachada comercial"
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute top-md left-md">
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      visibility
                    </span>
                    <span>Visión IA · Local Comercial</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/fotos')}
                className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add_a_photo
                </span>
                <span>Abrir Captura de Fotos (Fachada, Interior, Inventario)</span>
              </button>
            </section>

            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="bg-surface-container-low border border-outline-variant rounded-md p-md flex flex-col gap-sm">
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Fotos listas para exportar a PDF
                  </span>
                  <span className="font-label text-label-sm text-primary">
                    {totalPhotos} fotos totales
                  </span>
                </div>
                <ul className="flex flex-col gap-xs">
                  {activeFolder.photos.fachada.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-sm px-sm py-xs rounded-sm bg-surface-container-lowest border border-outline-variant"
                    >
                      <div className="flex items-center gap-sm min-w-0">
                        <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                          storefront
                        </span>
                        <span className="font-body text-body-sm text-on-surface truncate">{p.name}</span>
                      </div>
                      <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                        Fachada · PDF
                      </span>
                    </li>
                  ))}
                  {activeFolder.photos.interior.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-sm px-sm py-xs rounded-sm bg-surface-container-lowest border border-outline-variant"
                    >
                      <div className="flex items-center gap-sm min-w-0">
                        <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                          store
                        </span>
                        <span className="font-body text-body-sm text-on-surface truncate">{p.name}</span>
                      </div>
                      <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                        Interior · PDF
                      </span>
                    </li>
                  ))}
                  {activeFolder.photos.inventario.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-sm px-sm py-xs rounded-sm bg-surface-container-lowest border border-outline-variant"
                    >
                      <div className="flex items-center gap-sm min-w-0">
                        <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                          inventory_2
                        </span>
                        <span className="font-body text-body-sm text-on-surface truncate">{p.name}</span>
                      </div>
                      <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                        Inventario · PDF
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                <header className="flex items-start justify-between gap-md">
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">
                      Análisis Visual del Local
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Etiquetado automático por Visión IA
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      verified
                    </span>
                    <span>Incluido en PDF</span>
                  </span>
                </header>
                <dl className="grid grid-cols-1 gap-md pt-sm border-t border-outline-variant">
                  <div>
                    <dt className="font-label text-label-sm text-on-surface-variant">Estado del local</dt>
                    <dd className="font-body text-body-md text-on-surface text-pretty">
                      Fachada comercial en buen estado operativo, santamaría abierta, vitrina limpia e
                      iluminación interior activa.
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-md">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Conteo visible</dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">~48 unidades</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">
                        Categoría detectada
                      </dt>
                      <dd className="font-body text-body-md text-on-surface">Bebidas y víveres</dd>
                    </div>
                  </div>
                </dl>
              </article>
            </section>
          </div>
        )}
      </div>

      {/* Post-Extraction Actions */}
      <div className="pt-sm grid grid-cols-1 sm:grid-cols-2 gap-md">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
            add_circle
          </span>
          <span>Agregar otro documento</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/fotos')}
          className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
        >
          <span>Terminar y agregar fotos (3 tipos)</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </AppShell>
  );
}
