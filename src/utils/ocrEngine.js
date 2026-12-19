import Tesseract from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function preprocessImageForOcr(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1800;
      const minWidth = 1000;
      let width = img.width;
      let height = img.height;

      if (width < minWidth) {
        const ratio = minWidth / width;
        width = minWidth;
        height = Math.round(height * ratio);
      } else if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.filter = 'grayscale(100%) contrast(115%) brightness(106%)';
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function runOcrOnImage(imageSource, onProgress) {
  const prepared =
    typeof imageSource === 'string' && imageSource.startsWith('data:image')
      ? await preprocessImageForOcr(imageSource)
      : imageSource;

  const result = await Tesseract.recognize(prepared, 'spa+eng', {
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof m.progress === 'number') {
        onProgress?.(Math.round(m.progress * 100));
      }
    },
  });

  const rawText = (result?.data?.text || '').trim();
  const confidence = Math.round(result?.data?.confidence || 0);
  return { rawText, confidence };
}

function resizeForCloudUpload(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let width = img.width;
      let height = img.height;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function runCloudAiOcr(imageDataUrl, fileName = 'documento.jpg', onProgress) {
  onProgress?.(20);
  try {
    const compressed = await resizeForCloudUpload(imageDataUrl);
    onProgress?.(45);

    const resp = await fetch('/api/ocr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: compressed,
        mimeType: 'image/jpeg',
        fileName,
      }),
    });

    if (resp.ok) {
      const data = await resp.json();
      onProgress?.(100);
      const fields = { ...(data.extractedFields || {}) };
      if (fields.fechaNacimiento && !fields.edad) {
        const computedAge = calculateAgeFromDate(fields.fechaNacimiento);
        if (computedAge) fields.edad = computedAge;
      }
      return {
        provider: 'gemini-vision',
        type: data.type || 'rif',
        confidence: data.confidence || 98,
        rawText: data.rawText || '',
        extractedFields: fields,
      };
    }

    const errJson = await resp.json().catch(() => ({}));
    const fallbackReason =
      errJson?.error === 'GEMINI_API_KEY_MISSING'
        ? 'Falta GEMINI_API_KEY en Vercel; usando OCR local.'
        : 'Usando OCR local.';

    const local = await runOcrOnImage(imageDataUrl, (p) => onProgress?.(45 + Math.round(p * 0.55)));
    const parsed = parseDocumentFields(local.rawText, fileName);
    return {
      provider: 'tesseract-local',
      fallbackReason,
      type: parsed.type,
      confidence: local.confidence || 85,
      rawText: local.rawText,
      extractedFields: parsed.extractedFields,
    };
  } catch {
    const local = await runOcrOnImage(imageDataUrl, (p) => onProgress?.(45 + Math.round(p * 0.55)));
    const parsed = parseDocumentFields(local.rawText, fileName);
    return {
      provider: 'tesseract-local',
      fallbackReason: 'Sin conexión a la nube; usando OCR local.',
      type: parsed.type,
      confidence: local.confidence || 85,
      rawText: local.rawText,
      extractedFields: parsed.extractedFields,
    };
  }
}

export async function processPdfFile(file, onProgress) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  // Renderizar página 1 para vista previa visual
  const page1 = await pdf.getPage(1);
  const viewport = page1.getViewport({ scale: 1.5 });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  await page1.render({ canvasContext: ctx, viewport }).promise;
  const previewUrl = canvas.toDataURL('image/png');

  onProgress?.(35);

  // Enviar directamente el PDF a Gemini Vision (como en docuextract-ve) si pesa <= 3MB
  if (file.size <= 3 * 1024 * 1024) {
    try {
      const base64Pdf = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('No se pudo leer el PDF'));
        reader.readAsDataURL(file);
      });
      const resp = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Pdf,
          mimeType: 'application/pdf',
          fileName: file.name,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        onProgress?.(100);
        const fields = { ...(data.extractedFields || {}) };
        if (fields.fechaNacimiento && !fields.edad) {
          const computedAge = calculateAgeFromDate(fields.fechaNacimiento);
          if (computedAge) fields.edad = computedAge;
        }
        return {
          rawText: data.rawText || '',
          confidence: data.confidence || 98,
          previewUrl,
          pageCount: pdf.numPages,
          cloudFields: fields,
          cloudType: data.type || 'rif',
        };
      }
    } catch {
      // Continuar con extracción local si falla la nube
    }
  }

  // Extraer texto nativo de hasta 3 páginas
  let extractedText = '';
  const maxPages = Math.min(pdf.numPages, 3);
  for (let i = 1; i <= maxPages; i++) {
    onProgress?.(Math.round((i / maxPages) * 40));
    const page = i === 1 ? page1 : await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageStr = content.items.map((item) => item.str).join(' ');
    extractedText += pageStr + '\n';
  }

  extractedText = extractedText.trim();

  // Si es PDF escaneado (sin texto seleccionable), ejecutar OCR en la nube sobre el render
  if (extractedText.length < 25) {
    const ocrResult = await runCloudAiOcr(previewUrl, file.name, (p) => {
      onProgress?.(40 + Math.round(p * 0.6));
    });
    return {
      rawText: ocrResult.rawText,
      confidence: ocrResult.confidence || 90,
      previewUrl,
      pageCount: pdf.numPages,
      cloudFields: ocrResult.provider === 'gemini-vision' ? ocrResult.extractedFields : null,
      cloudType: ocrResult.provider === 'gemini-vision' ? ocrResult.type : null,
    };
  }

  onProgress?.(100);
  return {
    rawText: extractedText,
    confidence: 99,
    previewUrl,
    pageCount: pdf.numPages,
  };
}

function parseDateParts(dateStr) {
  const m = dateStr.match(/(\d{2})[/\-.](\d{2})[/\-.](\d{4})/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { day, month, year, formatted: `${m[1]}/${m[2]}/${m[3]}` };
}

function calculateAgeFromDate(dateStr) {
  const parts = parseDateParts(dateStr);
  if (!parts) return null;
  const today = new Date();
  let age = today.getFullYear() - parts.year;
  const mDiff = today.getMonth() + 1 - parts.month;
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < parts.day)) {
    age--;
  }
  if (age < 0 || age > 120) return null;
  return `${age} años`;
}

const NOISE_WORDS_REGEX =
  /\b(rep[uú]blica|bolivariana|venezuela|c[eé]dula|identidad|ministerio|poder|popular|saime|director|venezolan[oa]|extranjer[oa]|solter[oa]|casad[oa]|divorciad[oa]|viud[oa]|concubin[oa]|firma|titular|fecha|nacimiento|expedici[oó]n|vencimiento|estado|civil|nacionalidad|oficina|registro|seniat|rif|apellidos?|nombres?)\b/i;

function cleanPersonName(str) {
  if (!str) return null;
  const cleaned = str
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 3 || NOISE_WORDS_REGEX.test(cleaned)) return null;
  // Title Case limpio
  return cleaned
    .split(' ')
    .filter((w) => w.length > 1)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function isPersonNameCandidate(str) {
  if (!str) return false;
  const trimmed = str.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (trimmed.length < 4 || trimmed.length > 48) return false;
  if (/\d/.test(str)) return false;
  if (NOISE_WORDS_REGEX.test(trimmed)) return false;
  const words = trimmed.split(' ').filter((w) => w.length >= 2);
  return words.length >= 1 && words.length <= 4;
}

function extractLabeledLineValue(lines, labelRegex) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(labelRegex);
    if (match) {
      const after = line.replace(labelRegex, '').replace(/^[:.\-_\s|]+/, '').trim();
      const cleanedAfter = cleanPersonName(after);
      if (cleanedAfter) {
        return cleanedAfter;
      }
      for (let j = i + 1; j <= Math.min(i + 2, lines.length - 1); j++) {
        const nextClean = cleanPersonName(lines[j]);
        if (nextClean) return nextClean;
      }
    }
  }
  return null;
}

export function parseDocumentFields(rawText, fileName = '') {
  const text = rawText || '';
  const lowerText = text.toLowerCase();
  const lowerName = fileName.toLowerCase();

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1);

  // 1. RIF: J-40891234-5 / V-12345678-9 / G-20000000-1
  const rifMatch = text.match(/\b([JVEGP])[-\s]?(\d{8})[-\s]?(\d)\b/i);
  const rif = rifMatch
    ? `${rifMatch[1].toUpperCase()}-${rifMatch[2]}-${rifMatch[3]}`
    : null;

  // 2. Cédula / DNI / ID
  const cedMatch =
    text.match(/\b([VE])[-\s.]?(\d{1,2}\.?\d{3}\.?\d{3})\b/i) ||
    text.match(/(?:c[eé]dula|c\.?i\.?|identidad|dni|documento)[:\s#]*([VE]?[-\s]?\d[\d.]{5,10})/i);
  let cedula = null;
  if (cedMatch) {
    if (cedMatch[2]) {
      cedula = `${cedMatch[1].toUpperCase()}-${cedMatch[2]}`;
    } else {
      cedula = cedMatch[1].replace(/\s+/g, '');
    }
  }

  // 2b. Datos detallados de Cédula de Identidad
  let nombres = extractLabeledLineValue(lines, /\b(?:n[o0]mbres?|n[o0]m8res?)\b/i);
  let apellidos = extractLabeledLineValue(lines, /\b(?:apellid[o0]s?|ape[il1]{2}id[o0]s?)\b/i);

  // Fallback posicional si las etiquetas pequeñas de la cédula no fueron leídas por OCR
  if ((!nombres || !apellidos) && (cedula || /c[eé]dula|identidad|venezolan|saime/i.test(lowerText))) {
    const candidates = lines
      .filter((l) => isPersonNameCandidate(l))
      .map((l) => cleanPersonName(l))
      .filter(Boolean);

    if (!apellidos && candidates.length >= 1) {
      apellidos = candidates[0];
    }
    if (!nombres && candidates.length >= 2) {
      const second = candidates.find((c) => c !== apellidos);
      if (second) nombres = second;
    }
  }

  let nacionalidad = null;
  if (/\bvenezolan[oa]\b/i.test(text) || (cedula && /^V/i.test(cedula))) {
    nacionalidad = 'Venezolana';
  } else if (/\bextranjer[oa]\b/i.test(text) || (cedula && /^E/i.test(cedula))) {
    nacionalidad = 'Extranjera';
  } else {
    const nacVal = extractLabeledLineValue(lines, /\bnacionalidad\b/i);
    if (nacVal) nacionalidad = nacVal;
  }

  let estadoCivil = null;
  const estMatch = text.match(/\b(solter[oa]|casad[oa]|divorciad[oa]|viud[oa]|concubin[oa])\b/i);
  if (estMatch) {
    const w = estMatch[1].toLowerCase();
    estadoCivil = w.charAt(0).toUpperCase() + w.slice(1);
  } else {
    const estLine = extractLabeledLineValue(lines, /\bestado\s*civil\b/i);
    if (estLine) estadoCivil = estLine;
  }

  // Fechas en el texto (DD/MM/YYYY o DD-MM-YYYY)
  const dateRegexGlobal = /\b(\d{2}[/\-.]\d{2}[/\-.]\d{4})\b/g;
  const allDates = [...text.matchAll(dateRegexGlobal)]
    .map((m) => parseDateParts(m[1]))
    .filter(Boolean)
    .sort((a, b) => a.year - b.year || a.month - b.month || a.day - b.day);

  const nacLabelMatch = text.match(
    /(?:f\.?\s*nac|fecha\s*(?:de)?\s*nacimiento|nacimiento)[:\s]*(\d{2}[/\-.]\d{2}[/\-.]\d{4})/i
  );
  const expLabelMatch = text.match(
    /(?:f\.?\s*exp|fecha\s*(?:de)?\s*expedici[oó]n|expedici[oó]n)[:\s]*(\d{2}[/\-.]\d{2}[/\-.]\d{4})/i
  );
  const venLabelMatch = text.match(
    /(?:f\.?\s*ven|fecha\s*(?:de)?\s*vencimiento|vencimiento|vence)[:\s]*(\d{2}[/\-.]\d{2}[/\-.]\d{4})/i
  );

  let fechaNacimiento = nacLabelMatch
    ? parseDateParts(nacLabelMatch[1])?.formatted
    : allDates.length >= 1 && allDates[0].year < 2012
      ? allDates[0].formatted
      : null;

  let fechaExpedicion = expLabelMatch
    ? parseDateParts(expLabelMatch[1])?.formatted
    : allDates.length >= 3
      ? allDates[1].formatted
      : null;

  let fechaVencimiento = venLabelMatch
    ? parseDateParts(venLabelMatch[1])?.formatted
    : allDates.length >= 2
      ? allDates[allDates.length - 1].formatted
      : null;

  const edad = fechaNacimiento ? calculateAgeFromDate(fechaNacimiento) : null;

  // 3. Correo electrónico
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const correo = emailMatch ? emailMatch[0].toLowerCase() : null;

  // 4. Teléfono (Venezuela o internacional)
  const phoneMatch = text.match(
    /(?:\+?\d{1,3}[-\s]?)?(?:\(?\d{3,4}\)?[-\s]?)?\d{3}[-\s]?\d{4}/
  );
  const telefono =
    phoneMatch && phoneMatch[0].replace(/\D/g, '').length >= 10
      ? phoneMatch[0].trim()
      : null;

  // 5. Cuenta bancaria (20 dígitos o IBAN/cuenta larga)
  const cuentaMatch = text.match(/\b(\d{4}[-\s]?\d{4}[-\s]?\d{2}[-\s]?\d{10}|\d{20})\b/);
  let cuenta = null;
  if (cuentaMatch) {
    const digits = cuentaMatch[1].replace(/\D/g, '');
    if (digits.length === 20) {
      cuenta = `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}-${digits.slice(12, 16)}-${digits.slice(16, 20)}`;
    }
  }

  // 6. Razón Social / Empresa / Nombre
  const razonLine = lines.find((l) =>
    /\b(C\.?A\.?|S\.?A\.?|S\.?R\.?L\.?|LLC|INC|COMPANIA|DISTRIBUIDORA|INVERSIONES|COMERCIAL|EMPRESA)\b/i.test(l)
  );
  const razon = razonLine ? razonLine.slice(0, 80) : null;

  // 7. Acta / Registro Mercantil
  const actaLine = lines.find((l) =>
    /\b(registro\s+mercantil|tomo|acta\s+constitutiva|folio|protocolo|notar[ií]a)\b/i.test(l)
  );
  const acta = actaLine ? actaLine.slice(0, 90) : null;

  // Clasificación automática por contenido real
  let type = 'rif';
  if (cuenta || /banco|pago\s*m[oó]vil|transferencia|iban|cuenta\s+corriente/i.test(lowerText) || /pag|ban|cta/.test(lowerName)) {
    type = 'pago';
  } else if (acta || /acta|mercantil|notar[ií]a|estatutos/i.test(lowerText) || /acta|reg/.test(lowerName)) {
    type = 'acta';
  } else if (
    (cedula && !rif) ||
    nombres ||
    apellidos ||
    /c[eé]dula|identidad|nacionalidad|rep[uú]blica|apellidos|nombres/i.test(lowerText) ||
    /ced|id/.test(lowerName)
  ) {
    type = 'cedula';
  } else if (rif || razon || /seniat|rif|contribuyente|fiscal/i.test(lowerText) || /rif/.test(lowerName)) {
    type = 'rif';
  }

  const extractedFields = {};
  if (cedula) extractedFields.cedula = cedula;
  if (nombres) extractedFields.nombres = nombres;
  if (apellidos) extractedFields.apellidos = apellidos;
  if (nacionalidad) extractedFields.nacionalidad = nacionalidad;
  if (fechaNacimiento) extractedFields.fechaNacimiento = fechaNacimiento;
  if (edad) extractedFields.edad = edad;
  if (estadoCivil) extractedFields.estadoCivil = estadoCivil;
  if (fechaExpedicion) extractedFields.fechaExpedicion = fechaExpedicion;
  if (fechaVencimiento) extractedFields.fechaVencimiento = fechaVencimiento;
  if (rif) extractedFields.rif = rif;
  if (razon) extractedFields.razon = razon;
  if (acta) extractedFields.acta = acta;
  if (telefono) extractedFields.telefono = telefono;
  if (correo) extractedFields.correo = correo;
  if (cuenta) extractedFields.cuenta = cuenta;

  return {
    type,
    extractedFields,
  };
}
