import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import DocumentCropModal from '../components/DocumentCropModal';
import { SAMPLE_IMAGES, useApp } from '../context/AppContext';
import {
  parseDocumentFields,
  processPdfFile,
  runCloudAiOcr,
} from '../utils/ocrEngine';

const DOC_CATEGORIES = [
  { id: 'cedula', label: 'Cédula', icon: 'badge' },
  { id: 'rif', label: 'RIF', icon: 'description' },
  { id: 'acta', label: 'Acta Constitutiva', icon: 'gavel' },
  { id: 'pago', label: 'Contacto / Pago', icon: 'account_balance' },
];

const FIELD_LABELS = {
  cedula: 'Número de Cédula',
  nombres: 'Nombres',
  apellidos: 'Apellidos',
  nacionalidad: 'Nacionalidad',
  fechaNacimiento: 'Fecha de Nacimiento',
  edad: 'Edad',
  estadoCivil: 'Estado Civil',
  fechaExpedicion: 'Fecha de Expedición',
  fechaVencimiento: 'Fecha de Vencimiento',
  rif: 'Número de RIF',
  razon: 'Razón Social',
  acta: 'Registro Mercantil / Acta',
  telefono: 'Teléfono',
  correo: 'Correo Electrónico',
  cuenta: 'Cuenta Bancaria (20 dígitos)',
};

function ExtractedInputField({ id, label, value, mono = false, onChange }) {
  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={id} className="font-label text-label-sm text-on-surface-variant">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value || ''}
        placeholder="Sin detectar"
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-sm py-xs rounded bg-surface border border-outline-variant text-on-surface focus:border-primary focus:ring-1 focus:ring-primary ${
          mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-md'
        }`}
      />
    </div>
  );
}

export default function ScannerPage() {
  const navigate = useNavigate();
  const {
    activeFolder,
    addDocumentToActive,
    clearAllActiveExpediente,
    updateActiveForm,
    isFieldEnabled,
  } = useApp();
  const fileInputRef = useRef(null);
  const carouselRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [mainTab, setMainTab] = useState('docs'); // 'docs' | 'local'
  const [selectedDocType, setSelectedDocType] = useState('cedula');
  const [activeDocIndex, setActiveDocIndex] = useState(0);

  const [isScanning, setIsScanning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [scanToast, setScanToast] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cropQueue, setCropQueue] = useState([]); // [{ imageSrc, fileName }]

  const docs = activeFolder.documents || [];

  const totalPhotos =
    (activeFolder.photos?.fachada?.length || 0) +
    (activeFolder.photos?.interior?.length || 0) +
    (activeFolder.photos?.inventario?.length || 0);

  useEffect(() => {
    if (docs.length === 0) {
      setActiveDocIndex(0);
    } else if (activeDocIndex >= docs.length) {
      setActiveDocIndex(docs.length - 1);
    }
  }, [docs.length, activeDocIndex]);

  useEffect(() => {
    const current = docs[activeDocIndex];
    if (current?.type) {
      setSelectedDocType(current.type);
    }
  }, [activeDocIndex, docs]);

  // Detener cámara al desmontar
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const openCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Tu navegador no soporta acceso directo a cámara. Usa "Subir" para elegir una foto.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError('No se pudo acceder a la cámara (permiso denegado o sin cámara). Puedes usar "Subir".');
    }
  };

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

  const processImageWithOcr = async (imageDataUrl, fileName) => {
    setIsScanning(true);
    setOcrProgress(0);
    setScanToast('');
    try {
      const result = await runCloudAiOcr(imageDataUrl, fileName, setOcrProgress);
      const { type, extractedFields, rawText, confidence, provider, fallbackReason } = result;
      const cat = DOC_CATEGORIES.find((c) => c.id === type) || DOC_CATEGORIES[1];

      const newDoc = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: cat.id,
        name: fileName,
        label: `${cat.label} · ${confidence}%`,
        icon: cat.icon,
        previewUrl: imageDataUrl,
        isPdf: false,
        provider,
        rawText: rawText || '(No se detectó texto legible en la imagen)',
        confidence: confidence || 85,
        extractedFields,
      };

      const nextIdx = docs.length;
      addDocumentToActive(newDoc, extractedFields);
      const detectedCount = Object.keys(extractedFields).length;
      const engineTag = provider === 'gemini-vision' ? 'Gemini Vision IA' : 'OCR local';
      setScanToast(
        detectedCount > 0
          ? `${engineTag} en "${fileName}": ${detectedCount} campo(s) extraído(s).${fallbackReason ? ` (${fallbackReason})` : ''}`
          : `${engineTag} en "${fileName}" (${confidence}%).${fallbackReason ? ` (${fallbackReason})` : ''}`
      );
      setTimeout(() => scrollToDoc(nextIdx), 100);
    } catch {
      setScanToast(`No se pudo ejecutar el OCR sobre "${fileName}".`);
    } finally {
      setIsScanning(false);
      setOcrProgress(0);
    }
  };

  const captureFromCamera = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopCamera();
    setCropQueue((prev) => [...prev, { imageSrc: dataUrl, fileName: `camara_${Date.now()}.jpg` }]);
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (isPdf) {
        setIsScanning(true);
        setOcrProgress(0);
        setScanToast('');
        try {
          const { rawText, confidence, previewUrl, pageCount, cloudFields, cloudType } =
            await processPdfFile(file, setOcrProgress);
          const parsedLocal = parseDocumentFields(rawText, file.name);
          const type = cloudType || parsedLocal.type;
          const extractedFields = cloudFields || parsedLocal.extractedFields;
          const cat = DOC_CATEGORIES.find((c) => c.id === type) || DOC_CATEGORIES[1];

          const newDoc = {
            id: `doc-${Date.now()}-${i}`,
            type: cat.id,
            name: file.name,
            label: `${cat.label} · ${confidence}%`,
            icon: cat.icon,
            previewUrl,
            isPdf: true,
            pageCount,
            rawText: rawText || '(No se detectó texto en el PDF)',
            confidence,
            extractedFields,
          };
          const nextIdx = docs.length + i;
          addDocumentToActive(newDoc, extractedFields);
          const count = Object.keys(extractedFields).length;
          setScanToast(
            count > 0
              ? `PDF "${file.name}" (${pageCount} pág.) escaneado: ${count} campo(s) extraído(s).`
              : `PDF "${file.name}" (${pageCount} pág.) escaneado (confianza ${confidence}%).`
          );
          setTimeout(() => scrollToDoc(nextIdx), 100);
        } catch {
          setScanToast(`No se pudo procesar el PDF "${file.name}".`);
        } finally {
          setIsScanning(false);
          setOcrProgress(0);
        }
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        if (dataUrl) {
          setCropQueue((prev) => [...prev, { imageSrc: dataUrl, fileName: file.name }]);
        }
      }
    }
    e.target.value = '';
  };

  const handleClearDocs = () => {
    clearAllActiveExpediente();
    setActiveDocIndex(0);
    setScanToast('Se limpiaron todos los campos, documentos y fotos seleccionadas.');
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

        {cameraError && (
          <div
            role="alert"
            className="mt-md p-sm px-md rounded bg-warning-container text-on-warning-container border border-warning flex items-center gap-sm font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              videocam_off
            </span>
            <span>{cameraError}</span>
          </div>
        )}

        {/* PANEL 1: DOCUMENTOS LEGALES */}
        {mainTab === 'docs' ? (
          <div className="mt-lg grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            {/* Left: OCR en vivo (Cámara Real o Visor uno a uno con scroll) */}
            <section className="lg:col-span-6 flex flex-col gap-md">
              <div className="relative rounded-lg overflow-hidden bg-secondary border border-outline-variant">
                {cameraOpen ? (
                  <div className="relative aspect-video bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-md left-1/2 -translate-x-1/2 flex items-center gap-sm z-10">
                      <button
                        type="button"
                        onClick={captureFromCamera}
                        className="inline-flex items-center gap-xs px-lg py-sm rounded-full bg-primary text-on-primary font-label text-label-md shadow-lg hover:bg-on-primary-container"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          camera
                        </span>
                        <span>Tomar Foto y Escanear</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-secondary text-on-secondary font-label text-label-sm shadow-lg"
                      >
                        <span>Cancelar</span>
                      </button>
                    </div>
                  </div>
                ) : (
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
                            {isPdfFile && !doc.previewUrl ? (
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
                                  {doc.label}
                                </span>
                              </div>
                            ) : (
                              <img
                                src={imgSrc}
                                alt={`Vista OCR de ${doc.name}`}
                                className="w-full h-full object-contain bg-secondary"
                              />
                            )}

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
                          Lote vacío. Abre la cámara o sube imágenes para escanear con OCR real.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* OCR Alignment Frame Overlay */}
                <div className="absolute inset-lg border-2 border-dashed border-on-primary/60 rounded pointer-events-none overflow-hidden">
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
                        ? `Leyendo OCR... ${ocrProgress}%`
                        : cameraOpen
                          ? 'Cámara en vivo · Enfoca el documento'
                          : activeDoc
                            ? `OCR en vivo · ${activeDoc.label}`
                            : 'OCR en vivo · Listo'}
                    </span>
                  </span>
                </div>

                {/* Bottom Right Focus Pill */}
                {!cameraOpen && (
                  <div className="absolute bottom-md right-md pointer-events-none">
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary text-on-tertiary font-label text-label-sm">
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>
                        {activeDoc?.provider === 'gemini-vision' ? 'Gemini Vision IA' : 'OCR Híbrido IA'}
                      </span>
                    </span>
                  </div>
                )}

                {/* Prev / Next Arrows */}
                {!cameraOpen && docs.length > 1 && (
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

              {/* Barra de progreso OCR real */}
              {isScanning && (
                <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-150"
                    style={{ width: `${ocrProgress}%` }}
                  />
                </div>
              )}

              {/* Paginador rápido */}
              {docs.length > 0 && !cameraOpen && (
                <div className="flex items-center justify-between gap-sm px-xs">
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    Documento {activeDocIndex + 1} de {docs.length} (desliza o usa las flechas)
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

              {/* Controles: Cámara, Subir, Limpiar */}
              <div className="grid grid-cols-3 gap-sm">
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={cameraOpen ? captureFromCamera : openCamera}
                  className="inline-flex items-center justify-center gap-xs px-md py-md rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container disabled:opacity-60 transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>{cameraOpen ? 'Escanear' : 'Cámara'}</span>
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
                  accept=".jpg,.jpeg,.png,.webp,.pdf,image/*"
                  onChange={handleFilesSelected}
                  className="sr-only"
                />

                <button
                  type="button"
                  onClick={handleClearDocs}
                  disabled={isScanning}
                  title="Borra todos los campos llenos, documentos y fotos"
                  className="inline-flex items-center justify-center gap-xs px-md py-md rounded bg-error-container text-on-error-container border border-error/20 font-label text-label-md hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete_sweep
                  </span>
                  <span>Limpiar Todo</span>
                </button>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant">
                Sube imágenes (JPG, PNG) o usa la cámara real. El motor Tesseract OCR lee el texto y
                autocompleta Cédula, RIF, cuentas y teléfonos.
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
                  Extracción OCR real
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
                      No hay documentos en el lote. Usa Cámara o Subir.
                    </li>
                  )}
                </ul>
              </div>

              {/* Datos extraídos del documento activo */}
              {activeDoc?.extractedFields && (
                <article className="bg-primary-container border border-primary/40 rounded-md p-md flex flex-col gap-sm">
                  <header className="flex items-center justify-between gap-sm">
                    <span className="font-label text-label-md text-on-primary-container">
                      Extraído de: {activeDoc.name}
                    </span>
                    <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                      {activeDoc.label}
                    </span>
                  </header>
                  {Object.keys(activeDoc.extractedFields).filter((k) => isFieldEnabled(k)).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm pt-xs border-t border-primary/20">
                      {Object.entries(activeDoc.extractedFields)
                        .filter(([k]) => isFieldEnabled(k))
                        .map(([k]) => (
                          <ExtractedInputField
                            key={k}
                            id={`active-doc-field-${k}`}
                            label={FIELD_LABELS[k] || k}
                            value={activeFolder.formData[k] ?? activeDoc.extractedFields[k]}
                            mono={[
                              'cedula',
                              'rif',
                              'fechaNacimiento',
                              'edad',
                              'fechaExpedicion',
                              'fechaVencimiento',
                              'telefono',
                              'cuenta',
                            ].includes(k)}
                            onChange={(val) => updateActiveForm(k, val)}
                          />
                        ))}
                    </div>
                  ) : (
                    <p className="font-body text-body-sm text-on-primary-container">
                      Documento leído. Revisa el texto OCR completo abajo si no coincide con campos
                      estándar (RIF, Cédula, Cuenta, Teléfono, Correo).
                    </p>
                  )}
                </article>
              )}

              {/* Texto OCR crudo del documento activo */}
              {activeDoc?.rawText && (
                <details
                  open
                  className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden"
                >
                  <summary className="cursor-pointer px-md py-sm bg-surface-container-low font-label text-label-sm text-on-surface flex items-center justify-between">
                    <span>Ver texto OCR extraído de "{activeDoc.name}"</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      expand_more
                    </span>
                  </summary>
                  <pre className="p-md font-mono text-body-sm text-on-surface-variant whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {activeDoc.rawText}
                  </pre>
                </details>
              )}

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
                        OCR automático · Campos mapeados al formulario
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md pt-sm border-t border-outline-variant">
                    {isFieldEnabled('cedula') && (
                      <ExtractedInputField
                        id="scan-cedula"
                        label="Número de Cédula"
                        value={activeFolder.formData.cedula}
                        mono
                        onChange={(val) => updateActiveForm('cedula', val)}
                      />
                    )}
                    {isFieldEnabled('nombres') && (
                      <ExtractedInputField
                        id="scan-nombres"
                        label="Nombres"
                        value={activeFolder.formData.nombres}
                        onChange={(val) => updateActiveForm('nombres', val)}
                      />
                    )}
                    {isFieldEnabled('apellidos') && (
                      <ExtractedInputField
                        id="scan-apellidos"
                        label="Apellidos"
                        value={activeFolder.formData.apellidos}
                        onChange={(val) => updateActiveForm('apellidos', val)}
                      />
                    )}
                    {isFieldEnabled('nacionalidad') && (
                      <ExtractedInputField
                        id="scan-nacionalidad"
                        label="Nacionalidad"
                        value={activeFolder.formData.nacionalidad}
                        onChange={(val) => updateActiveForm('nacionalidad', val)}
                      />
                    )}
                    {isFieldEnabled('fechaNacimiento') && (
                      <ExtractedInputField
                        id="scan-fnac"
                        label="Fecha de Nacimiento"
                        value={activeFolder.formData.fechaNacimiento}
                        mono
                        onChange={(val) => updateActiveForm('fechaNacimiento', val)}
                      />
                    )}
                    {isFieldEnabled('edad') && (
                      <ExtractedInputField
                        id="scan-edad"
                        label="Edad"
                        value={activeFolder.formData.edad}
                        mono
                        onChange={(val) => updateActiveForm('edad', val)}
                      />
                    )}
                    {isFieldEnabled('estadoCivil') && (
                      <ExtractedInputField
                        id="scan-estcivil"
                        label="Estado Civil"
                        value={activeFolder.formData.estadoCivil}
                        onChange={(val) => updateActiveForm('estadoCivil', val)}
                      />
                    )}
                    {isFieldEnabled('fechaExpedicion') && (
                      <ExtractedInputField
                        id="scan-fexp"
                        label="Fecha de Expedición"
                        value={activeFolder.formData.fechaExpedicion}
                        mono
                        onChange={(val) => updateActiveForm('fechaExpedicion', val)}
                      />
                    )}
                    {isFieldEnabled('fechaVencimiento') && (
                      <ExtractedInputField
                        id="scan-fven"
                        label="Fecha de Vencimiento"
                        value={activeFolder.formData.fechaVencimiento}
                        mono
                        onChange={(val) => updateActiveForm('fechaVencimiento', val)}
                      />
                    )}
                  </div>
                </article>
              )}

              {selectedDocType === 'rif' && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                  <header className="flex items-start justify-between gap-md">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">Registro Fiscal (RIF)</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        OCR automático · Campos mapeados al formulario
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
                  <div className="grid grid-cols-1 gap-md pt-sm border-t border-outline-variant">
                    {isFieldEnabled('razon') && (
                      <ExtractedInputField
                        id="scan-razon"
                        label="Razón Social"
                        value={activeFolder.formData.razon}
                        onChange={(val) => updateActiveForm('razon', val)}
                      />
                    )}
                    {isFieldEnabled('rif') && (
                      <ExtractedInputField
                        id="scan-rif"
                        label="Número de RIF"
                        value={activeFolder.formData.rif}
                        mono
                        onChange={(val) => updateActiveForm('rif', val)}
                      />
                    )}
                  </div>
                </article>
              )}

              {selectedDocType === 'acta' && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
                  <header className="flex items-start justify-between gap-md">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">Acta Constitutiva</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        OCR automático · Campos mapeados al formulario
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
                  <div className="grid grid-cols-1 gap-md pt-sm border-t border-outline-variant">
                    {isFieldEnabled('acta') && (
                      <ExtractedInputField
                        id="scan-acta"
                        label="Registro Mercantil / Acta Constitutiva"
                        value={activeFolder.formData.acta}
                        mono
                        onChange={(val) => updateActiveForm('acta', val)}
                      />
                    )}
                  </div>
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
                        OCR automático · Campos mapeados al formulario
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-sm border-t border-outline-variant">
                    {isFieldEnabled('telefono') && (
                      <ExtractedInputField
                        id="scan-telefono"
                        label="Teléfono"
                        value={activeFolder.formData.telefono}
                        mono
                        onChange={(val) => updateActiveForm('telefono', val)}
                      />
                    )}
                    {isFieldEnabled('correo') && (
                      <ExtractedInputField
                        id="scan-correo"
                        label="Correo Electrónico"
                        value={activeFolder.formData.correo}
                        onChange={(val) => updateActiveForm('correo', val)}
                      />
                    )}
                    {isFieldEnabled('cuenta') && (
                      <div className="sm:col-span-2">
                        <ExtractedInputField
                          id="scan-cuenta"
                          label="Cuenta Bancaria (20 dígitos)"
                          value={activeFolder.formData.cuenta}
                          mono
                          onChange={(val) => updateActiveForm('cuenta', val)}
                        />
                      </div>
                    )}
                  </div>
                </article>
              )}
            </section>
          </div>
        ) : (
          /* PANEL 2: INSPECCIÓN DE LOCAL */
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
      {/* Modal de recorte de documento */}
      {cropQueue.length > 0 && (
        <DocumentCropModal
          imageSrc={cropQueue[0].imageSrc}
          fileName={cropQueue[0].fileName}
          onCancel={() => setCropQueue((prev) => prev.slice(1))}
          onConfirm={async (croppedDataUrl) => {
            const current = cropQueue[0];
            setCropQueue((prev) => prev.slice(1));
            await processImageWithOcr(croppedDataUrl, current.fileName);
          }}
        />
      )}
    </AppShell>
  );
}
