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
      ctx.filter = 'grayscale(100%) contrast(125%)';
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

  // Si es PDF escaneado (sin texto seleccionable), ejecutar Tesseract OCR sobre el render
  if (extractedText.length < 25) {
    const ocrResult = await runOcrOnImage(previewUrl, (p) => {
      onProgress?.(40 + Math.round(p * 0.6));
    });
    return {
      rawText: ocrResult.rawText,
      confidence: ocrResult.confidence || 85,
      previewUrl,
      pageCount: pdf.numPages,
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

export function parseDocumentFields(rawText, fileName = '') {
  const text = rawText || '';
  const lowerText = text.toLowerCase();
  const lowerName = fileName.toLowerCase();

  // 1. RIF: J-40891234-5 / V-12345678-9 / G-20000000-1
  const rifMatch = text.match(/\b([JVEGP])[-\s]?(\d{8})[-\s]?(\d)\b/i);
  const rif = rifMatch
    ? `${rifMatch[1].toUpperCase()}-${rifMatch[2]}-${rifMatch[3]}`
    : null;

  // 2. Cédula / DNI / ID
  const cedMatch =
    text.match(/\b([VE])[-\s]?(\d{1,2}\.?\d{3}\.?\d{3})\b/i) ||
    text.match(/(?:c[eé]dula|c\.?i\.?|identidad|dni|documento)[:\s#]*([VE]?[-\s]?\d[\d.]{5,10})/i);
  let cedula = null;
  if (cedMatch) {
    if (cedMatch[2]) {
      cedula = `${cedMatch[1].toUpperCase()}-${cedMatch[2]}`;
    } else {
      cedula = cedMatch[1].replace(/\s+/g, '');
    }
  }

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
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 3);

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
  } else if ((cedula && !rif) || /c[eé]dula|identidad|nacionalidad|rep[uú]blica|apellidos|nombres/i.test(lowerText) || /ced|id/.test(lowerName)) {
    type = 'cedula';
  } else if (rif || razon || /seniat|rif|contribuyente|fiscal/i.test(lowerText) || /rif/.test(lowerName)) {
    type = 'rif';
  }

  const extractedFields = {};
  if (rif) extractedFields.rif = rif;
  if (razon) extractedFields.razon = razon;
  if (cedula) extractedFields.cedula = cedula;
  if (acta) extractedFields.acta = acta;
  if (telefono) extractedFields.telefono = telefono;
  if (correo) extractedFields.correo = correo;
  if (cuenta) extractedFields.cuenta = cuenta;

  return {
    type,
    extractedFields,
  };
}
