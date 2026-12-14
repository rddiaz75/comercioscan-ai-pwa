import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { useApp } from '../context/AppContext';

function FormFieldRow({ id, label, value, mono = false, type = 'text', onChange }) {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignorar si clipboard no está disponible
    }
  };

  return (
    <div className="flex flex-col gap-xs">
      <div className="flex items-center justify-between gap-sm flex-wrap">
        <label htmlFor={id} className="font-label text-label-sm text-on-surface-variant">
          {label}
        </label>
        <div className="flex items-center gap-xs">
          <button
            type="button"
            onClick={handleCopy}
            className="px-sm py-xs rounded-sm bg-surface-container-low text-on-surface-variant hover:text-on-surface font-label text-label-sm inline-flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className={`px-sm py-xs rounded-sm font-label text-label-sm inline-flex items-center gap-xs ${
              editing
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              {editing ? 'check' : 'edit'}
            </span>
            <span>{editing ? 'Listo' : 'Editar'}</span>
          </button>

          <Link
            to="/escaner"
            className="px-sm py-xs rounded-sm bg-surface-container-low text-primary hover:bg-primary-container font-label text-label-sm inline-flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              refresh
            </span>
            <span>Re-escanear</span>
          </Link>
        </div>
      </div>

      <input
        id={id}
        type={type}
        readOnly={!editing}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-md py-sm rounded border focus:border-primary focus:ring-1 focus:ring-primary ${
          editing
            ? 'bg-surface-container-lowest border-primary'
            : 'bg-surface border-outline-variant'
        } ${
          mono
            ? 'font-mono text-mono-md text-on-surface tabular-nums'
            : 'font-body text-body-md text-on-surface'
        }`}
      />
    </div>
  );
}

export default function StructuredFormPage() {
  const navigate = useNavigate();
  const {
    state,
    activeFolder,
    updateActiveForm,
    markFolderPdfReady,
    clearAllActiveExpediente,
    isFieldEnabled,
  } = useApp();
  const customFields = (state.schemaFields || []).filter(
    (f) => f.group === 'custom' && f.enabled !== false
  );

  const totalPhotos =
    (activeFolder.photos?.fachada?.length || 0) +
    (activeFolder.photos?.interior?.length || 0) +
    (activeFolder.photos?.inventario?.length || 0);

  const handleSaveAndPdf = () => {
    markFolderPdfReady(activeFolder.id);
    navigate('/carpetas?tab=pdf');
  };

  return (
    <AppShell subtitle="Paso 2 de 2 · Formulario Web">
      {/* Autocomplete Summary Banner */}
      <div className="bg-primary-container border border-outline-variant rounded-md p-md flex items-center justify-between gap-md">
        <div className="flex items-center gap-sm min-w-0">
          <span
            className="material-symbols-outlined text-primary text-title-lg shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            auto_awesome
          </span>
          <div className="min-w-0">
            <p className="font-label text-label-md text-on-primary-container">
              Autocompletado por IA listo
            </p>
            <p className="font-body text-body-sm text-on-primary-container">
              {activeFolder.documents.length} documentos y {totalPhotos} fotos mapeados
            </p>
          </div>
        </div>
        <span className="px-sm py-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">
          98%
        </span>
      </div>

      {/* BLOQUE 1: IDENTIDAD Y EMPRESA */}
      <details
        open
        className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <summary className="cursor-pointer list-none px-lg py-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-md">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
              badge
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              Bloque 1: Identidad y Empresa
            </h2>
          </div>
          <span className="material-symbols-outlined text-outline text-title-md" aria-hidden="true">
            expand_more
          </span>
        </summary>

        <div className="p-lg flex flex-col gap-md">
          {isFieldEnabled('cedula') && (
            <FormFieldRow
              id="field-cedula"
              label="Cédula de Identidad"
              value={activeFolder.formData.cedula || ''}
              mono
              onChange={(val) => updateActiveForm('cedula', val)}
            />
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            {isFieldEnabled('nombres') && (
              <FormFieldRow
                id="field-nombres"
                label="Nombres"
                value={activeFolder.formData.nombres || ''}
                onChange={(val) => updateActiveForm('nombres', val)}
              />
            )}
            {isFieldEnabled('apellidos') && (
              <FormFieldRow
                id="field-apellidos"
                label="Apellidos"
                value={activeFolder.formData.apellidos || ''}
                onChange={(val) => updateActiveForm('apellidos', val)}
              />
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            {isFieldEnabled('nacionalidad') && (
              <FormFieldRow
                id="field-nacionalidad"
                label="Nacionalidad"
                value={activeFolder.formData.nacionalidad || ''}
                onChange={(val) => updateActiveForm('nacionalidad', val)}
              />
            )}
            {isFieldEnabled('fechaNacimiento') && (
              <FormFieldRow
                id="field-fnac"
                label="Fecha de Nacimiento"
                value={activeFolder.formData.fechaNacimiento || ''}
                mono
                onChange={(val) => updateActiveForm('fechaNacimiento', val)}
              />
            )}
            {isFieldEnabled('edad') && (
              <FormFieldRow
                id="field-edad"
                label="Edad Calculada"
                value={activeFolder.formData.edad || ''}
                mono
                onChange={(val) => updateActiveForm('edad', val)}
              />
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            {isFieldEnabled('estadoCivil') && (
              <FormFieldRow
                id="field-estcivil"
                label="Estado Civil"
                value={activeFolder.formData.estadoCivil || ''}
                onChange={(val) => updateActiveForm('estadoCivil', val)}
              />
            )}
            {isFieldEnabled('fechaExpedicion') && (
              <FormFieldRow
                id="field-fexp"
                label="Fecha de Expedición"
                value={activeFolder.formData.fechaExpedicion || ''}
                mono
                onChange={(val) => updateActiveForm('fechaExpedicion', val)}
              />
            )}
            {isFieldEnabled('fechaVencimiento') && (
              <FormFieldRow
                id="field-fven"
                label="Fecha de Vencimiento"
                value={activeFolder.formData.fechaVencimiento || ''}
                mono
                onChange={(val) => updateActiveForm('fechaVencimiento', val)}
              />
            )}
          </div>
          {isFieldEnabled('rif') && (
            <FormFieldRow
              id="field-rif"
              label="Número de RIF"
              value={activeFolder.formData.rif || ''}
              mono
              onChange={(val) => updateActiveForm('rif', val)}
            />
          )}
          {isFieldEnabled('razon') && (
            <FormFieldRow
              id="field-razon"
              label="Razón Social"
              value={activeFolder.formData.razon || ''}
              onChange={(val) => updateActiveForm('razon', val)}
            />
          )}
          {isFieldEnabled('acta') && (
            <FormFieldRow
              id="field-acta"
              label="Datos del Acta Constitutiva"
              value={activeFolder.formData.acta || ''}
              mono
              onChange={(val) => updateActiveForm('acta', val)}
            />
          )}
        </div>
      </details>

      {/* BLOQUE 2: CONTACTO Y FINANZAS */}
      <details
        open
        className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <summary className="cursor-pointer list-none px-lg py-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-md">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
              account_balance
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              Bloque 2: Contacto y Finanzas
            </h2>
          </div>
          <span className="material-symbols-outlined text-outline text-title-md" aria-hidden="true">
            expand_more
          </span>
        </summary>

        <div className="p-lg flex flex-col gap-md">
          {isFieldEnabled('telefono') && (
            <FormFieldRow
              id="field-telefono"
              label="Teléfono / Pago Móvil"
              value={activeFolder.formData.telefono || ''}
              mono
              onChange={(val) => updateActiveForm('telefono', val)}
            />
          )}
          {isFieldEnabled('correo') && (
            <FormFieldRow
              id="field-correo"
              label="Correo Electrónico"
              type="email"
              value={activeFolder.formData.correo || ''}
              onChange={(val) => updateActiveForm('correo', val)}
            />
          )}
          {isFieldEnabled('cuenta') && (
            <FormFieldRow
              id="field-cuenta"
              label="Banco y Cuenta (20 dígitos)"
              value={activeFolder.formData.cuenta || ''}
              mono
              onChange={(val) => updateActiveForm('cuenta', val)}
            />
          )}
          {customFields.map((cf) => (
            <FormFieldRow
              key={cf.id}
              id={`field-custom-${cf.id}`}
              label={cf.name}
              value={activeFolder.formData[cf.id] || ''}
              onChange={(val) => updateActiveForm(cf.id, val)}
            />
          ))}
        </div>
      </details>

      {/* BLOQUE 3: UBICACIÓN Y FOTOS */}
      <details
        open
        className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <summary className="cursor-pointer list-none px-lg py-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-md">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
              location_on
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              Bloque 3: Georreferencia y Anexo Fotográfico
            </h2>
          </div>
          <span className="material-symbols-outlined text-outline text-title-md" aria-hidden="true">
            expand_more
          </span>
        </summary>

        <div className="p-lg flex flex-col gap-md">
          {isFieldEnabled('gps') && (
            <FormFieldRow
              id="field-gps"
              label="Coordenadas GPS del Local"
              value={activeFolder.formData.gps || ''}
              mono
              onChange={(val) => updateActiveForm('gps', val)}
            />
          )}
          <div className="flex items-center justify-between gap-md p-md rounded bg-surface-container-low border border-outline-variant">
            <div>
              <p className="font-label text-label-sm text-on-surface">
                Fotos adjuntas para el expediente
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Fachada ({activeFolder.photos.fachada.length}) · Interior (
                {activeFolder.photos.interior.length}) · Inventario (
                {activeFolder.photos.inventario.length})
              </p>
            </div>
            <Link
              to="/fotos"
              className="px-md py-xs rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90"
            >
              Gestionar fotos
            </Link>
          </div>
        </div>
      </details>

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
          onClick={handleSaveAndPdf}
          className="sm:col-span-2 w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            picture_as_pdf
          </span>
          <span>Guardar expediente y generar PDF</span>
        </button>
      </div>
    </AppShell>
  );
}
