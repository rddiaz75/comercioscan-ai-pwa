import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { SAMPLE_IMAGES, useApp } from '../context/AppContext';

const PHOTO_CATEGORIES = {
  fachada: {
    id: 'fachada',
    label: 'Fachada',
    tag: 'Visión IA · Fachada exterior',
    title: 'Análisis: Fachada Exterior',
    desc: 'Fachada comercial en buen estado operativo, santamaría abierta, vitrina limpia e iluminación interior activa.',
    preview: SAMPLE_IMAGES.fachada,
    icon: 'storefront',
  },
  interior: {
    id: 'interior',
    label: 'Interior',
    tag: 'Visión IA · Interior / exhibición',
    title: 'Análisis: Interior y Exhibición',
    desc: 'Pasillos ordenados, neveras de refrigeración operativas y buena señalización de precios en anaqueles.',
    preview: SAMPLE_IMAGES.interior,
    icon: 'store',
  },
  inventario: {
    id: 'inventario',
    label: 'Inventario',
    tag: 'Visión IA · Inventario / mercancía',
    title: 'Análisis: Inventario y Mercancía',
    desc: 'Stock variado de productos de alta rotación, estantería abastecida y correcta conservación.',
    preview: SAMPLE_IMAGES.inventario,
    icon: 'inventory_2',
  },
};

export default function StorePhotosPage() {
  const navigate = useNavigate();
  const {
    state,
    activeFolder,
    addPhotoToActive,
    removePhotoFromActive,
    clearAllActiveExpediente,
  } = useApp();
  const [activeCat, setActiveCat] = useState('fachada');

  const config = PHOTO_CATEGORIES[activeCat];
  const photos = activeFolder.photos || { fachada: [], interior: [], inventario: [] };
  const totalPhotos =
    photos.fachada.length + photos.interior.length + photos.inventario.length;

  const handleTakePhoto = () => {
    const count = photos[activeCat].length + 1;
    addPhotoToActive(activeCat, {
      id: `${activeCat}-${Date.now()}`,
      name: `${activeCat}_0${count}.jpg`,
      url: config.preview,
    });
  };

  const handleMultiUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        addPhotoToActive(activeCat, {
          id: `${activeCat}-${Date.now()}-${idx}`,
          name: file.name,
          url: typeof reader.result === 'string' ? reader.result : config.preview,
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  return (
    <AppShell subtitle="Fotos del Local · Fachada · Interior · Inventario" backTo="/escaner">
      {/* 3 Category Selector Tabs */}
      <section aria-label="Categoría de fotografía">
        <div
          role="tablist"
          aria-label="Tipos de fotos del local"
          className="grid grid-cols-3 gap-xs p-xs rounded bg-surface-container-low border border-outline-variant"
        >
          {Object.values(PHOTO_CATEGORIES).map((cat) => {
            const isSelected = activeCat === cat.id;
            const count = photos[cat.id]?.length || 0;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveCat(cat.id)}
                className={`px-sm py-sm rounded-sm font-label text-label-sm text-center transition-colors duration-state-change ${
                  isSelected
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat.label} (<span className="tabular-nums">{count}</span>)
              </button>
            );
          })}
        </div>
      </section>

      {/* Split: Camera + Evidence Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
        {/* Left: Camera Viewfinder */}
        <section className="lg:col-span-6 flex flex-col gap-md">
          <div className="relative rounded-lg overflow-hidden bg-secondary border border-outline-variant">
            <img
              src={config.preview}
              alt={`Vista previa de cámara para ${config.label}`}
              className="w-full aspect-video object-cover"
            />
            <div className="absolute top-md left-md">
              <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  visibility
                </span>
                <span>{config.tag}</span>
              </span>
            </div>
            <div className="absolute bottom-md left-md">
              <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-surface-container-lowest text-on-surface font-mono text-label-sm tabular-nums">
                {state.user.coords}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-md">
            <button
              type="button"
              onClick={handleTakePhoto}
              className="inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_a_photo
              </span>
              <span>Tomar Foto</span>
            </button>

            <label
              htmlFor="photo-multi-upload"
              className="cursor-pointer inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                photo_library
              </span>
              <span>Subir varias</span>
            </label>
            <input
              id="photo-multi-upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleMultiUpload}
              className="sr-only"
            />
          </div>

          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-lg flex flex-col gap-md shadow-sm">
            <header className="flex items-start justify-between gap-md">
              <div>
                <h2 className="font-title text-title-md text-on-surface">{config.title}</h2>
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
                <span>Incluida en PDF</span>
              </span>
            </header>
            <p className="font-body text-body-md text-on-surface text-pretty">{config.desc}</p>
          </article>
        </section>

        {/* Right: 3-Type Photo Gallery */}
        <section className="lg:col-span-6 flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm">
            <div className="flex items-center gap-sm">
              <h2 className="font-headline text-title-md text-on-surface">
                Anexo Fotográfico PDF
              </h2>
              <span
                role="status"
                className="inline-flex items-center justify-center min-w-xl h-xl px-sm rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums"
              >
                {totalPhotos}
              </span>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">1 o más por tipo</span>
          </div>

          {[
            { key: 'fachada', title: '1. Fachada', icon: 'storefront' },
            { key: 'interior', title: '2. Interior / Exhibición', icon: 'store' },
            { key: 'inventario', title: '3. Inventario / Mercancía', icon: 'inventory_2' },
          ].map((group) => (
            <div
              key={group.key}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-md flex flex-col gap-sm"
            >
              <div className="flex items-center justify-between gap-sm">
                <div className="flex items-center gap-xs">
                  <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                    {group.icon}
                  </span>
                  <h3 className="font-title text-title-md text-on-surface">{group.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCat(group.key);
                    const count = photos[group.key].length + 1;
                    addPhotoToActive(group.key, {
                      id: `${group.key}-${Date.now()}`,
                      name: `${group.key}_0${count}.jpg`,
                      url: PHOTO_CATEGORIES[group.key].preview,
                    });
                  }}
                  className="inline-flex items-center gap-xs px-sm py-xs rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    add
                  </span>
                  <span>Agregar</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-sm">
                {photos[group.key].map((photo) => (
                  <figure
                    key={photo.id}
                    className="relative rounded overflow-hidden border border-outline-variant bg-surface-container-low group"
                  >
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="w-full aspect-video object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhotoFromActive(group.key, photo.id)}
                      aria-label={`Eliminar ${photo.name}`}
                      className="absolute top-xs right-xs w-6 h-6 rounded-full bg-secondary/80 text-on-secondary flex items-center justify-center opacity-80 hover:opacity-100"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        close
                      </span>
                    </button>
                    <figcaption className="px-sm py-xs flex items-center justify-between gap-xs">
                      <span className="font-body text-body-sm text-on-surface truncate">
                        {photo.name}
                      </span>
                      <span className="font-label text-label-sm text-tertiary">PDF</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* Primary Action */}
      <div className="pt-sm grid grid-cols-1 sm:grid-cols-3 gap-md">
        <button
          type="button"
          onClick={clearAllActiveExpediente}
          className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-error-container text-on-error-container border border-error/20 font-label text-label-lg hover:opacity-90 transition-opacity"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            delete_sweep
          </span>
          <span>Limpiar Todo</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/formulario')}
          className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
            assignment
          </span>
          <span>Revisar Formulario (Paso 2)</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/carpetas?tab=pdf')}
          className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            picture_as_pdf
          </span>
          <span>Incluir {totalPhotos} fotos y continuar al PDF</span>
        </button>
      </div>
    </AppShell>
  );
}
