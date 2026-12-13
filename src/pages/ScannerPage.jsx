import React, { useRef, useState } from 'react';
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
  const { activeFolder, addDocumentToActive } = useApp();
  const fileInputRef = useRef(null);

  const [mainTab, setMainTab] = useState('docs'); // 'docs' | 'local'
  const [selectedDocType, setSelectedDocType] = useState('cedula');
  const [isScanning, setIsScanning] = useState(false);
  const [scanToast, setScanToast] = useState('');

  const totalPhotos =
    (activeFolder.photos?.fachada?.length || 0) +
    (activeFolder.photos?.interior?.length || 0) +
    (activeFolder.photos?.inventario?.length || 0);

  const triggerSimulatedCapture = () => {
    setIsScanning(true);
    setScanToast('');
    setTimeout(() => {
      const cat = DOC_CATEGORIES.find((c) => c.id === selectedDocType) || DOC_CATEGORIES[0];
      const newDoc = {
        id: `doc-${Date.now()}`,
        type: cat.id,
        name: `captura_${cat.id}_${activeFolder.documents.length + 1}.jpg`,
        label: `${cat.label} · 98%`,
        icon: cat.icon,
      };
      addDocumentToActive(newDoc);
      setIsScanning(false);
      setScanToast(`Documento "${newDoc.name}" clasificado y extraído por IA.`);
    }, 650);
  };

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsScanning(true);
    setTimeout(() => {
      files.forEach((file, idx) => {
        const lower = file.name.toLowerCase();
        let type = 'rif';
        if (lower.includes('ced') || lower.includes('id')) type = 'cedula';
        else if (lower.includes('acta') || lower.includes('reg')) type = 'acta';
        else if (lower.includes('pag') || lower.includes('ban') || lower.includes('cta')) type = 'pago';
        const cat = DOC_CATEGORIES.find((c) => c.id === type) || DOC_CATEGORIES[1];

        addDocumentToActive({
          id: `doc-${Date.now()}-${idx}`,
          type: cat.id,
          name: file.name,
          label: `${cat.label} · 97%`,
          icon: cat.icon,
        });
      });
      setIsScanning(false);
      setScanToast(`${files.length} archivo(s) procesado(s) y clasificado(s) por IA.`);
      e.target.value = '';
    }, 600);
  };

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
            {/* Left: Camera & Upload */}
            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="relative rounded-lg overflow-hidden bg-secondary border border-outline-variant">
                <img
                  src={SAMPLE_IMAGES.docsCamera}
                  alt="Vista previa de cámara enfocando RIF y Cédula de Identidad"
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute inset-lg border-2 border-dashed border-on-primary rounded pointer-events-none overflow-hidden">
                  {isScanning && (
                    <div className="w-full h-1 bg-tertiary shadow-[0_0_12px_#047857] animate-scan-line" />
                  )}
                </div>
                <div className="absolute top-md left-md">
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      center_focus_strong
                    </span>
                    <span>{isScanning ? 'Procesando OCR IA...' : 'OCR en vivo · RIF / Cédula'}</span>
                  </span>
                </div>
                <div className="absolute bottom-md right-md">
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
              </div>

              <div className="grid grid-cols-2 gap-md">
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={triggerSimulatedCapture}
                  className="inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container disabled:opacity-60 transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>{isScanning ? 'Escaneando...' : 'Capturar'}</span>
                </button>

                <label
                  htmlFor="multi-file-input"
                  className="cursor-pointer inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    upload_file
                  </span>
                  <span>Subir varios</span>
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
              </div>

              <p className="font-body text-body-sm text-on-surface-variant">
                Puedes cargar múltiples archivos (JPG, PNG, PDF) o fotos en lote. La IA clasifica
                cada documento automáticamente.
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
                    {activeFolder.documents.length}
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
                  {activeFolder.documents.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-sm px-sm py-xs rounded-sm bg-surface-container-lowest border border-outline-variant"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDocType(doc.type)}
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
                  ))}
                  {activeFolder.documents.length === 0 && (
                    <li className="text-body-sm text-on-surface-variant py-sm text-center">
                      No hay documentos aún. Usa Capturar o Subir varios.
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
