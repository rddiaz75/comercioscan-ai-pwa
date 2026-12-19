import React, { useEffect, useRef, useState } from 'react';
import { detectAutoCropInsets } from '../utils/imageCropUtils';

export default function DocumentCropModal({ imageSrc, fileName, onConfirm, onCancel }) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);

  // Caja de recorte en porcentajes (0 a 100)
  const [crop, setCrop] = useState({ left: 6, top: 8, right: 94, bottom: 92 });
  const [rotation, setRotation] = useState(0);
  const [draggingHandle, setDraggingHandle] = useState(null);

  const runAutoDetect = async () => {
    const insets = await detectAutoCropInsets(imageSrc);
    if (insets) {
      setCrop({
        left: insets.left,
        top: insets.top,
        right: Math.max(insets.left + 15, 100 - insets.right),
        bottom: Math.max(insets.top + 15, 100 - insets.bottom),
      });
    }
  };

  useEffect(() => {
    runAutoDetect();
  }, [imageSrc]);

  const handlePointerMove = (e) => {
    if (!draggingHandle || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

    setCrop((prev) => {
      const next = { ...prev };
      const minGap = 12;
      if (draggingHandle.includes('l')) next.left = Math.min(xPct, prev.right - minGap);
      if (draggingHandle.includes('r')) next.right = Math.max(xPct, prev.left + minGap);
      if (draggingHandle.includes('t')) next.top = Math.min(yPct, prev.bottom - minGap);
      if (draggingHandle.includes('b')) next.bottom = Math.max(yPct, prev.top + minGap);
      return next;
    });
  };

  const stopDrag = () => setDraggingHandle(null);

  const handleConfirmCrop = (useFull = false) => {
    const img = imgRef.current;
    if (!img) {
      onConfirm(imageSrc);
      return;
    }

    // Crear canvas con rotación primero
    const rotCanvas = document.createElement('canvas');
    const isSwapped = rotation % 180 !== 0;
    rotCanvas.width = isSwapped ? img.naturalHeight : img.naturalWidth;
    rotCanvas.height = isSwapped ? img.naturalWidth : img.naturalHeight;
    const rCtx = rotCanvas.getContext('2d');
    rCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
    rCtx.rotate((rotation * Math.PI) / 180);
    rCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

    if (useFull) {
      onConfirm(rotCanvas.toDataURL('image/png'));
      return;
    }

    const sx = Math.round((crop.left / 100) * rotCanvas.width);
    const sy = Math.round((crop.top / 100) * rotCanvas.height);
    const sw = Math.max(10, Math.round(((crop.right - crop.left) / 100) * rotCanvas.width));
    const sh = Math.max(10, Math.round(((crop.bottom - crop.top) / 100) * rotCanvas.height));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = sw;
    outCanvas.height = sh;
    const oCtx = outCanvas.getContext('2d');
    oCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

    onConfirm(outCanvas.toDataURL('image/png'));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim/80 flex items-center justify-center p-md sm:p-lg select-none"
      onMouseMove={handlePointerMove}
      onMouseUp={stopDrag}
      onTouchMove={handlePointerMove}
      onTouchEnd={stopDrag}
    >
      <section className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-lg p-lg shadow-xl flex flex-col gap-md">
        <header className="flex items-center justify-between gap-sm">
          <div className="min-w-0">
            <h2 className="font-title text-title-md text-on-surface truncate">
              Recortar al borde del documento
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant truncate">{fileName}</p>
          </div>
          <div className="flex items-center gap-xs">
            <button
              type="button"
              onClick={runAutoDetect}
              className="inline-flex items-center gap-xs px-sm py-xs rounded bg-primary-container border border-primary/30 text-on-primary-container font-label text-label-sm hover:opacity-90"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>Auto-bordes</span>
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-xs px-sm py-xs rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                rotate_right
              </span>
              <span>Rotar</span>
            </button>
            <button
              type="button"
              onClick={() => setCrop({ left: 4, top: 6, right: 96, bottom: 94 })}
              className="inline-flex items-center gap-xs px-sm py-xs rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                crop_free
              </span>
              <span>Reiniciar</span>
            </button>
          </div>
        </header>

        {/* Área interactiva de recorte */}
        <div
          ref={containerRef}
          className="relative w-full max-h-[58vh] bg-secondary rounded overflow-hidden flex items-center justify-center touch-none"
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Documento a recortar"
            className="max-h-[58vh] w-full object-contain pointer-events-none transition-transform duration-150"
            style={{ transform: `rotate(${rotation}deg)` }}
          />

          {/* Máscara oscura exterior usando box-shadow en el marco de recorte */}
          <div
            className="absolute border-2 border-primary pointer-events-none"
            style={{
              left: `${crop.left}%`,
              top: `${crop.top}%`,
              width: `${crop.right - crop.left}%`,
              height: `${crop.bottom - crop.top}%`,
              boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.58)',
            }}
          >
            {/* Guías internas */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-40">
              <div className="border-r border-b border-on-primary" />
              <div className="border-r border-b border-on-primary" />
              <div className="border-b border-on-primary" />
              <div className="border-r border-b border-on-primary" />
              <div className="border-r border-b border-on-primary" />
              <div className="border-b border-on-primary" />
            </div>
          </div>

          {/* 4 Esquinas arrastrables */}
          {[
            { id: 'lt', x: crop.left, y: crop.top, cursor: 'nwse-resize' },
            { id: 'rt', x: crop.right, y: crop.top, cursor: 'nesw-resize' },
            { id: 'lb', x: crop.left, y: crop.bottom, cursor: 'nesw-resize' },
            { id: 'rb', x: crop.right, y: crop.bottom, cursor: 'nwse-resize' },
          ].map((h) => (
            <button
              key={h.id}
              type="button"
              aria-label={`Ajustar esquina ${h.id}`}
              onMouseDown={(e) => {
                e.preventDefault();
                setDraggingHandle(h.id);
              }}
              onTouchStart={() => setDraggingHandle(h.id)}
              className="absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary border-2 border-on-primary shadow-md z-10"
              style={{ left: `${h.x}%`, top: `${h.y}%`, cursor: h.cursor }}
            />
          ))}
        </div>

        <p className="font-body text-body-sm text-on-surface-variant">
          Arrastra los puntos azules en las esquinas para ajustar el recorte exactamente al borde
          del documento y mejorar la lectura del OCR.
        </p>

        <footer className="flex flex-wrap items-center justify-end gap-sm pt-xs">
          <button
            type="button"
            onClick={onCancel}
            className="px-md py-sm rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => handleConfirmCrop(true)}
            className="px-md py-sm rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container"
          >
            Usar foto completa
          </button>
          <button
            type="button"
            onClick={() => handleConfirmCrop(false)}
            className="inline-flex items-center gap-xs px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              crop
            </span>
            <span>Recortar y Escanear OCR</span>
          </button>
        </footer>
      </section>
    </div>
  );
}
