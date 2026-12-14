import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'comercioscan_pwa_state_v1';

export const SAMPLE_IMAGES = {
  docsCamera:
    'https://lh3.googleusercontent.com/aida/ALJJyrDWAJw_jCQl76Y32be2hnDPGeCZ0axVZ7sX0MCuD5dQDJk4AKaJnaAkqq5T5pPBwsJdK0wOlUpiS8b1r3PHQp2bbZHYD5Zk8tH1XWWDn9xhSaMbQfaGz0f4pXBImzAX2LwstQQ43HU9mNlmC7N_zYU46HTgo7l6prztkcGyAYnb1ltpeEEp3cvPATHLZlqO4YZp_wW6Y2X7eeFC7b5-MRKaVEa2IQDpdrAdlLp7A5xpoXS8bpRJ',
  fachada:
    'https://lh3.googleusercontent.com/aida/ALJJyrD9cngTtXNPAXcrkGj9aUP0Hcch6kIC1EpJyJOyKjIy6GUbk9uNrVl46BHL-lbQ4anVmtrGdnPehHUK5UscIfeZisVB_hq6IQ5O5cUEYgDCLQjxRYxIO1MIfnJnXfpKgxMezs0bS6wuAyNHQ3baMMoVgYIeraf4GsgZzNr-wtD6MDzXKcWZuWgqUOGmJNbCPNzg3w-PjaikFrtnI1hk0ZqpeH3qA_aHH6yYh3lHacfB9Yk1GRyKRKOILRAb',
  interior:
    'https://lh3.googleusercontent.com/aida/ALJJyrDhXy1guoP3CCFtHMFscTvdzOdoYkY_Bos-MdLTgCFL4k_RWyE2H5cnduN3JGaFWDyp0t7LTZlOFzJBdCK6o0XHZF8NhZ2Ml1vpeAHD4kPLvw0_I_klBlmyTA2xXm8P3XmRezPYu7TY8N1kTlZWXm0lZv7RRng38paokW4k3Fv7FlwMqV3qVC4Mch6sp1qcSs8E-G92i5OiW-fo1ayoFR1FJ6oTVGsSTjd2VOhRUK-sFPXhExWgPLWTXqo-ctM',
  inventario:
    'https://lh3.googleusercontent.com/aida/ALJJyrAw5cykplP1_Lg3M46CBOZUO0U3VyL2z2FfdzmoqM8PCusZ5M0gihHPqlQee0zqvMuV5lyz5agjwHcruzfDXSW_gS-iy2B-RRogx7lZZoMyTSxNR0nUTsE5ufiskVIjBUgL7T0LwtJQ4vZVHIolOlKoAIec9Jr7ZgBuhjmZDsUWNp4pRTbYN8JosLa8Z7YF32gaM4Urno5w2n7sIawBpWnv9cVRMAgJNVVHQYpn1FARU_dFQkMBbrg8Fgnx6SUAUg',
};

const INITIAL_FOLDERS = [
  {
    id: 'central-andina',
    name: 'Distribuidora Central Andina C.A.',
    rif: 'J-40891234-5',
    status: 'PDF Listo',
    auditStatus: 'Verificado',
    updatedAt: 'Hoy · 09:42',
    capturer: 'Carlos Mendoza',
    coords: '10.4806° N, 66.9036° W',
    formData: {
      cedula: 'V-19.482.310',
      nombres: 'Carlos Eduardo',
      apellidos: 'Mendoza Ríos',
      nacionalidad: 'Venezolana',
      fechaNacimiento: '15/05/1992',
      edad: '34 años',
      estadoCivil: 'Soltero',
      fechaExpedicion: '14/10/2019',
      fechaVencimiento: '14/10/2029',
      rif: 'J-40891234-5',
      razon: 'Distribuidora Central Andina C.A.',
      acta: 'Reg. Mercantil II · Tomo 42-A · Nro. 18',
      telefono: '+58 414-8291044',
      correo: 'admin@centralandina.com',
      cuenta: '0102-0482-9100-0038-4712',
      gps: '10.4806° N, 66.9036° W',
    },
    documents: [
      { id: 'doc-1', type: 'cedula', name: 'cedula_carlos_mendoza.jpg', label: 'Cédula · 99%', icon: 'badge' },
      { id: 'doc-2', type: 'rif', name: 'rif_central_andina.pdf', label: 'RIF · 98%', icon: 'description' },
      { id: 'doc-3', type: 'acta', name: 'acta_constitutiva_2024.pdf', label: 'Acta · 96%', icon: 'gavel' },
      { id: 'doc-4', type: 'pago', name: 'datos_bancarios_pago.png', label: 'Pago · 99%', icon: 'account_balance' },
    ],
    photos: {
      fachada: [
        { id: 'f-1', name: 'fachada_01.jpg', url: SAMPLE_IMAGES.fachada },
        { id: 'f-2', name: 'fachada_02.jpg', url: SAMPLE_IMAGES.fachada },
      ],
      interior: [{ id: 'i-1', name: 'interior_01.jpg', url: SAMPLE_IMAGES.interior }],
      inventario: [{ id: 'inv-1', name: 'inventario_01.jpg', url: SAMPLE_IMAGES.inventario }],
    },
  },
  {
    id: 'los-pinos',
    name: 'Inversiones Los Pinos S.R.L.',
    rif: 'J-40519822-1',
    status: 'Exportado',
    auditStatus: 'Verificado',
    updatedAt: 'Ayer · 16:15',
    capturer: 'Ana Sofía Rojas',
    coords: '10.4912° N, 66.8794° W',
    formData: {
      cedula: 'V-22.104.558 · Ana Sofía Rojas Paredes',
      rif: 'J-40519822-1',
      razon: 'Inversiones Los Pinos S.R.L.',
      acta: 'Reg. Mercantil I · Tomo 19-B · Nro. 04',
      telefono: '+58 412-9034112',
      correo: 'contacto@lospinos.com.ve',
      cuenta: '0105-0021-4400-0091-2231',
      gps: '10.4912° N, 66.8794° W',
    },
    documents: [
      { id: 'lp-1', type: 'cedula', name: 'cedula_ana_rojas.jpg', label: 'Cédula · 99%', icon: 'badge' },
      { id: 'lp-2', type: 'rif', name: 'rif_los_pinos.pdf', label: 'RIF · 97%', icon: 'description' },
      { id: 'lp-3', type: 'pago', name: 'cuenta_mercantil.png', label: 'Pago · 98%', icon: 'account_balance' },
    ],
    photos: {
      fachada: [{ id: 'lp-f1', name: 'fachada_pinos_01.jpg', url: SAMPLE_IMAGES.fachada }],
      interior: [
        { id: 'lp-i1', name: 'interior_pinos_01.jpg', url: SAMPLE_IMAGES.interior },
        { id: 'lp-i2', name: 'interior_pinos_02.jpg', url: SAMPLE_IMAGES.interior },
      ],
      inventario: [
        { id: 'lp-inv1', name: 'inventario_pinos_01.jpg', url: SAMPLE_IMAGES.inventario },
        { id: 'lp-inv2', name: 'inventario_pinos_02.jpg', url: SAMPLE_IMAGES.inventario },
      ],
    },
  },
  {
    id: 'abasto-esquina',
    name: 'Abasto La Esquina C.A.',
    rif: 'J-31204981-0',
    status: 'Borrador',
    auditStatus: 'Pendiente',
    updatedAt: '10 Dic · 11:08',
    capturer: 'Luis Alberto Beltrán',
    coords: '10.4731° N, 66.9182° W',
    formData: {
      cedula: 'V-15.882.901 · Luis Alberto Beltrán',
      rif: 'J-31204981-0',
      razon: 'Abasto La Esquina C.A.',
      acta: 'Reg. Mercantil III · Tomo 08-C · Nro. 55',
      telefono: '+58 424-1129873',
      correo: 'abastolaesquina@gmail.com',
      cuenta: '0134-0311-2200-0012-8840',
      gps: '10.4731° N, 66.9182° W',
    },
    documents: [
      { id: 'ae-1', type: 'cedula', name: 'cedula_luis_beltran.jpg', label: 'Cédula · 95%', icon: 'badge' },
      { id: 'ae-2', type: 'rif', name: 'rif_la_esquina.pdf', label: 'RIF · 94%', icon: 'description' },
    ],
    photos: {
      fachada: [{ id: 'ae-f1', name: 'fachada_esquina.jpg', url: SAMPLE_IMAGES.fachada }],
      interior: [{ id: 'ae-i1', name: 'interior_esquina.jpg', url: SAMPLE_IMAGES.interior }],
      inventario: [{ id: 'ae-inv1', name: 'inventario_esquina.jpg', url: SAMPLE_IMAGES.inventario }],
    },
  },
];

const INITIAL_SCHEMA_FIELDS = [
  { id: 'cedula', name: 'Número de Cédula', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'nombres', name: 'Nombres', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'apellidos', name: 'Apellidos', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'nacionalidad', name: 'Nacionalidad', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'fechaNacimiento', name: 'Fecha de Nacimiento', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'edad', name: 'Edad Calculada', group: 'cedula', meta: 'Bloque 1 · Calculado desde Nacimiento', badge: 'Auto', badgeType: 'primary', enabled: true },
  { id: 'estadoCivil', name: 'Estado Civil', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'fechaExpedicion', name: 'Fecha de Expedición', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'fechaVencimiento', name: 'Fecha de Vencimiento', group: 'cedula', meta: 'Bloque 1 · Cédula de Identidad', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'rif', name: 'Número de RIF', group: 'rif', meta: 'Bloque 1 · Regex: ^[JVEGP]-\\d{8}-\\d$', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'razon', name: 'Razón Social', group: 'rif', meta: 'Bloque 1 · Registro Fiscal', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'acta', name: 'Datos del Acta Constitutiva', group: 'acta', meta: 'Bloque 1 · Registro Mercantil', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'telefono', name: 'Teléfono / Pago Móvil', group: 'pago', meta: 'Bloque 2 · Contacto y Finanzas', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'correo', name: 'Correo Electrónico', group: 'pago', meta: 'Bloque 2 · Contacto y Finanzas', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'cuenta', name: 'Banco y Cuenta (20 dígitos)', group: 'pago', meta: 'Bloque 2 · Longitud fija 20 dígitos', badge: 'OCR IA', badgeType: 'tertiary', enabled: true },
  { id: 'gps', name: 'Coordenadas GPS del Local', group: 'ubicacion', meta: 'Bloque 3 · Georreferencia obligatoria', badge: 'GPS', badgeType: 'primary', enabled: true },
];

const INITIAL_API_LOGS = [
  { id: 'log-1', time: '10:08:42', endpoint: 'POST /v2/ocr/extract-batch', status: '200 OK', latency: '238 ms' },
  { id: 'log-2', time: '10:07:19', endpoint: 'POST /v2/vision/classify-store', status: '200 OK', latency: '312 ms' },
  { id: 'log-3', time: '10:05:04', endpoint: 'POST /v2/expedientes/pdf', status: '201 CREATED', latency: '410 ms' },
];

const INITIAL_USERS = [
  {
    id: 'usr-dev-1',
    name: 'Roberto Díaz',
    email: 'diazo.robertod@gmail.com',
    password: 'Rddo313..',
    role: 'dev',
    roleLabel: 'Desarrollador',
    capturesToday: 0,
    status: 'Activo',
  },
  {
    id: 'usr-adm-1',
    name: 'María Laura Díaz',
    email: 'admin@comercioscan.ai',
    password: 'Admin123..',
    role: 'admin',
    roleLabel: 'Supervisor Regional',
    capturesToday: 2,
    status: 'Activo',
  },
  {
    id: 'usr-1',
    name: 'Carlos Eduardo Mendoza',
    email: 'cmendoza@comercioscan.ai',
    password: 'User123..',
    role: 'usuario',
    roleLabel: 'Capturador en campo',
    capturesToday: 9,
    status: 'Activo',
  },
  {
    id: 'usr-2',
    name: 'Ana Sofía Rojas',
    email: 'arojas@comercioscan.ai',
    password: 'User123..',
    role: 'usuario',
    roleLabel: 'Capturador en campo',
    capturesToday: 7,
    status: 'Activo',
  },
  {
    id: 'usr-3',
    name: 'Luis Alberto Beltrán',
    email: 'lbeltran@comercioscan.ai',
    password: 'User123..',
    role: 'usuario',
    roleLabel: 'Auditor Junior',
    capturesToday: 3,
    status: 'Revisión',
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud-1',
    userName: 'Carlos Eduardo Mendoza',
    userEmail: 'cmendoza@comercioscan.ai',
    userRole: 'usuario',
    loginTimestamp: Date.now() - 1000 * 60 * 42,
    logoutTimestamp: Date.now() - 1000 * 60 * 14,
    status: 'Finalizada',
    actions: [
      { time: '09:12:04', detail: 'Inició sesión en ComercioScan AI' },
      { time: '09:18:30', detail: 'Escaneó 4 documentos legales (Cédula, RIF, Acta, Pago)' },
      { time: '09:26:11', detail: 'Subió 4 fotos de local (Fachada, Interior, Inventario)' },
      { time: '09:40:02', detail: 'Generó PDF Expediente_J408912345.pdf' },
    ],
  },
  {
    id: 'aud-2',
    userName: 'Ana Sofía Rojas',
    userEmail: 'arojas@comercioscan.ai',
    userRole: 'usuario',
    loginTimestamp: Date.now() - 1000 * 60 * 120,
    logoutTimestamp: Date.now() - 1000 * 60 * 95,
    status: 'Finalizada',
    actions: [
      { time: '07:45:19', detail: 'Inició sesión en ComercioScan AI' },
      { time: '08:02:44', detail: 'Actualizó expediente Inversiones Los Pinos S.R.L.' },
    ],
  },
];

const DEFAULT_STATE = {
  theme: 'light',
  user: {
    authenticated: false,
    name: 'Carlos Eduardo Mendoza',
    email: 'cmendoza@comercioscan.ai',
    role: 'usuario',
    gpsAuthorized: false,
    coords: '10.4806° N, 66.9036° W',
  },
  users: INITIAL_USERS,
  auditLogs: INITIAL_AUDIT_LOGS,
  currentAuditId: null,
  activeFolderId: 'central-andina',
  folders: INITIAL_FOLDERS,
  schemaFields: INITIAL_SCHEMA_FIELDS,
  ocrThreshold: 92,
  permissions: {
    offlinePdf: true,
    mandatoryGps: true,
  },
  apiLogs: INITIAL_API_LOGS,
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const hasNewSchema =
          Array.isArray(parsed.schemaFields) &&
          parsed.schemaFields.some((f) => f.id === 'cedula' && typeof f.enabled === 'boolean');
        return {
          ...DEFAULT_STATE,
          ...parsed,
          schemaFields: hasNewSchema ? parsed.schemaFields : INITIAL_SCHEMA_FIELDS,
        };
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
    return DEFAULT_STATE;
  });

  const [themeTransition, setThemeTransition] = useState({
    active: false,
    targetTheme: 'light',
    origin: { x: '50%', y: '50%' },
    key: 0,
  });

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = (origin = { x: '50%', y: '50%' }) => {
    if (themeTransition.active) return;
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    setThemeTransition((prev) => ({
      active: true,
      targetTheme: nextTheme,
      origin,
      key: prev.key + 1,
    }));

    setTimeout(() => {
      setState((prev) => ({ ...prev, theme: nextTheme }));
    }, 1350);

    setTimeout(() => {
      setThemeTransition((prev) => ({ ...prev, active: false }));
    }, 3600);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar errores de cuota
    }
  }, [state]);

  const activeFolder =
    state.folders.find((f) => f.id === state.activeFolderId) || state.folders[0];

  const recordAuditAction = (detail) => {
    const time = new Date().toTimeString().slice(0, 8);
    setState((prev) => {
      if (!prev.currentAuditId) return prev;
      return {
        ...prev,
        auditLogs: prev.auditLogs.map((log) =>
          log.id === prev.currentAuditId
            ? { ...log, actions: [{ time, detail }, ...log.actions] }
            : log
        ),
      };
    });
  };

  const authenticate = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const found = (state.users || INITIAL_USERS).find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) return null;

    const auditId = `aud-${Date.now()}`;
    const now = Date.now();
    const time = new Date(now).toTimeString().slice(0, 8);

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        name: found.name,
        email: found.email,
        role: found.role,
        authenticated: true,
        gpsAuthorized: true,
      },
      currentAuditId: auditId,
      auditLogs: [
        {
          id: auditId,
          userName: found.name,
          userEmail: found.email,
          userRole: found.role,
          loginTimestamp: now,
          logoutTimestamp: null,
          status: 'En línea',
          actions: [{ time, detail: 'Inició sesión en ComercioScan AI' }],
        },
        ...(prev.auditLogs || []),
      ],
    }));
    return found;
  };

  const login = (userData) => {
    const auditId = `aud-${Date.now()}`;
    const now = Date.now();
    const time = new Date(now).toTimeString().slice(0, 8);
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...userData,
        authenticated: true,
      },
      currentAuditId: auditId,
      auditLogs: [
        {
          id: auditId,
          userName: userData.name || prev.user.name,
          userEmail: userData.email || prev.user.email,
          userRole: userData.role || prev.user.role,
          loginTimestamp: now,
          logoutTimestamp: null,
          status: 'En línea',
          actions: [{ time, detail: 'Inició sesión en ComercioScan AI' }],
        },
        ...(prev.auditLogs || []),
      ],
    }));
  };

  const logout = () => {
    const now = Date.now();
    const time = new Date(now).toTimeString().slice(0, 8);
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        authenticated: false,
      },
      currentAuditId: null,
      auditLogs: (prev.auditLogs || []).map((log) =>
        log.id === prev.currentAuditId
          ? {
              ...log,
              logoutTimestamp: now,
              status: 'Finalizada',
              actions: [{ time, detail: 'Cerró sesión' }, ...log.actions],
            }
          : log
      ),
    }));
  };

  const addUser = ({ name, email, password, role }) => {
    const roleLabel =
      role === 'dev'
        ? 'Desarrollador'
        : role === 'admin'
          ? 'Administrador'
          : 'Capturador en campo';
    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
      roleLabel,
      capturesToday: 0,
      status: 'Activo',
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...(prev.users || INITIAL_USERS)],
    }));
    recordAuditAction(`Creó usuario ${newUser.name} (${roleLabel})`);
    return newUser;
  };

  const switchRole = (role) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        role,
        authenticated: true,
      },
    }));
  };

  const refreshGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const latStr = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`;
        const lngStr = `${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'E' : 'W'}`;
        const coords = `${latStr}, ${lngStr}`;
        setState((prev) => ({
          ...prev,
          user: { ...prev.user, coords, gpsAuthorized: true },
        }));
      },
      () => {
        // Mantener coordenadas de respaldo si el permiso es denegado
      },
      { timeout: 5000 }
    );
  };

  const appendApiLog = (endpoint, status = '200 OK', latency = '215 ms') => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    setState((prev) => ({
      ...prev,
      apiLogs: [
        { id: `log-${Date.now()}`, time, endpoint, status, latency },
        ...prev.apiLogs.slice(0, 9),
      ],
    }));
  };

  const addDocumentToActive = (doc, extractedFields = null) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) => {
        if (f.id !== prev.activeFolderId) return f;
        const mergedForm = extractedFields
          ? { ...f.formData, ...extractedFields }
          : f.formData;
        return {
          ...f,
          name: extractedFields?.razon || f.name,
          rif: extractedFields?.rif || f.rif,
          formData: mergedForm,
          documents: [...f.documents, doc],
          updatedAt: 'Ahora',
        };
      }),
    }));
    appendApiLog('POST /v2/ocr/extract-batch', '200 OK', `${190 + Math.floor(Math.random() * 90)} ms`);
    recordAuditAction(`Escaneó/subió documento "${doc.name}"`);
  };

  const clearDocumentsFromActive = () => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === prev.activeFolderId
          ? { ...f, documents: [], updatedAt: 'Ahora' }
          : f
      ),
    }));
    recordAuditAction('Limpió el lote de documentos del escáner');
  };

  const clearAllActiveExpediente = () => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) => {
        if (f.id !== prev.activeFolderId) return f;
        const emptyForm = Object.keys(f.formData || {}).reduce((acc, key) => {
          acc[key] = '';
          return acc;
        }, {});
        return {
          ...f,
          formData: emptyForm,
          documents: [],
          photos: { fachada: [], interior: [], inventario: [] },
          updatedAt: 'Ahora',
        };
      }),
    }));
    recordAuditAction('Limpió todos los campos, documentos y fotos del expediente');
  };

  const addPhotoToActive = (category, photo) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === prev.activeFolderId
          ? {
              ...f,
              photos: {
                ...f.photos,
                [category]: [...f.photos[category], photo],
              },
              updatedAt: 'Ahora',
            }
          : f
      ),
    }));
    appendApiLog('POST /v2/vision/classify-store', '200 OK', `${240 + Math.floor(Math.random() * 110)} ms`);
  };

  const removePhotoFromActive = (category, photoId) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === prev.activeFolderId
          ? {
              ...f,
              photos: {
                ...f.photos,
                [category]: f.photos[category].filter((p) => p.id !== photoId),
              },
            }
          : f
      ),
    }));
  };

  const updateActiveForm = (key, value) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === prev.activeFolderId
          ? {
              ...f,
              name: key === 'razon' ? value : f.name,
              rif: key === 'rif' ? value : f.rif,
              formData: {
                ...f.formData,
                [key]: value,
              },
              updatedAt: 'Ahora',
            }
          : f
      ),
    }));
  };

  const createFolder = (name, rif) => {
    const id = `folder-${Date.now()}`;
    const newFolder = {
      id,
      name: name.trim(),
      rif: rif.trim().toUpperCase(),
      status: 'Borrador',
      auditStatus: 'Pendiente',
      updatedAt: 'Ahora',
      capturer: state.user.name,
      coords: state.user.coords,
      formData: {
        cedula: `V-19.482.310 · ${state.user.name}`,
        rif: rif.trim().toUpperCase(),
        razon: name.trim(),
        acta: 'Pendiente por escanear',
        telefono: '+58 414-0000000',
        correo: 'contacto@comercio.com',
        cuenta: '0102-0000-0000-0000-0000',
        gps: state.user.coords,
      },
      documents: [],
      photos: {
        fachada: [],
        interior: [],
        inventario: [],
      },
    };
    setState((prev) => ({
      ...prev,
      activeFolderId: id,
      folders: [newFolder, ...prev.folders],
    }));
    recordAuditAction(`Creó carpeta "${newFolder.name}" (${newFolder.rif})`);
    return id;
  };

  const setActiveFolderId = (id) => {
    setState((prev) => ({ ...prev, activeFolderId: id }));
  };

  const markFolderPdfReady = (id) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === id ? { ...f, status: 'PDF Listo', updatedAt: 'Ahora' } : f
      ),
    }));
    appendApiLog('POST /v2/expedientes/pdf', '201 CREATED', '385 ms');
    recordAuditAction(`Generó PDF del expediente ${id}`);
  };

  const updateFolderAuditStatus = (id, auditStatus) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.map((f) =>
        f.id === id ? { ...f, auditStatus } : f
      ),
    }));
    recordAuditAction(`Cambió estado de auditoría (${id}) a "${auditStatus}"`);
  };

  const addSchemaField = (name, meta) => {
    const cleanId = name.trim().toLowerCase().replace(/\s+/g, '_');
    setState((prev) => ({
      ...prev,
      schemaFields: [
        ...prev.schemaFields,
        {
          id: cleanId,
          name: name.trim(),
          group: 'custom',
          meta,
          badge: 'Personalizado',
          badgeType: 'primary',
          enabled: true,
        },
      ],
    }));
    recordAuditAction(`Agregó campo de esquema "${name}"`);
  };

  const toggleSchemaFieldEnabled = (id) => {
    setState((prev) => {
      const target = prev.schemaFields.find((f) => f.id === id);
      const nextEnabled = target ? !target.enabled : true;
      return {
        ...prev,
        schemaFields: prev.schemaFields.map((field) =>
          field.id === id ? { ...field, enabled: nextEnabled } : field
        ),
      };
    });
    recordAuditAction(`Cambió visibilidad del campo "${id}"`);
  };

  const isFieldEnabled = (id) => {
    const field = (state.schemaFields || INITIAL_SCHEMA_FIELDS).find((f) => f.id === id);
    return field ? field.enabled !== false : true;
  };

  const setOcrThreshold = (val) => {
    setState((prev) => ({ ...prev, ocrThreshold: val }));
  };

  const togglePermission = (key) => {
    setState((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key],
      },
    }));
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeFolder,
        themeTransition,
        toggleTheme,
        authenticate,
        login,
        logout,
        switchRole,
        addUser,
        recordAuditAction,
        refreshGps,
        addDocumentToActive,
        clearDocumentsFromActive,
        clearAllActiveExpediente,
        addPhotoToActive,
        removePhotoFromActive,
        updateActiveForm,
        createFolder,
        setActiveFolderId,
        markFolderPdfReady,
        updateFolderAuditStatus,
        addSchemaField,
        toggleSchemaFieldEnabled,
        isFieldEnabled,
        setOcrThreshold,
        togglePermission,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
