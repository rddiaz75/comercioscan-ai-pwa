import Tesseract from 'tesseract.js';

export async function runOcrOnImage(imageSource, onProgress) {
  const result = await Tesseract.recognize(imageSource, 'spa', {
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

export function parseDocumentFields(rawText, fileName = '') {
  const text = rawText || '';
  const lowerText = text.toLowerCase();
  const lowerName = fileName.toLowerCase();

  // 1. RIF: J-40891234-5 / V-12345678-9
  const rifMatch = text.match(/\b([JVEGP])[-\s]?(\d{8})[-\s]?(\d)\b/i);
  const rif = rifMatch
    ? `${rifMatch[1].toUpperCase()}-${rifMatch[2]}-${rifMatch[3]}`
    : null;

  // 2. Cédula: V-19.482.310 o V19482310
  const cedMatch =
    text.match(/\b([VE])[-\s]?(\d{1,2}\.?\d{3}\.?\d{3})\b/i) ||
    text.match(/(?:c[eé]dula|c\.?i\.?|identidad)[:\s]*([VE]?[-\s]?\d{1,2}\.?\d{3}\.?\d{3})/i);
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

  // 4. Teléfono
  const phoneMatch = text.match(
    /(?:\+?58[-\s]?4\d{2}[-\s]?\d{7}|\b0?4(?:12|14|16|24|26)[-\s]?\d{3}[-\s]?\d{4}\b)/
  );
  const telefono = phoneMatch ? phoneMatch[0].replace(/\s+/g, '-') : null;

  // 5. Cuenta bancaria (20 dígitos)
  const cuentaMatch = text.match(/\b(\d{4}[-\s]?\d{4}[-\s]?\d{2}[-\s]?\d{10}|\d{20})\b/);
  let cuenta = null;
  if (cuentaMatch) {
    const digits = cuentaMatch[1].replace(/\D/g, '');
    if (digits.length === 20) {
      cuenta = `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}-${digits.slice(12, 16)}-${digits.slice(16, 20)}`;
    }
  }

  // 6. Razón Social (busca líneas con C.A., S.A., S.R.L.)
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 3);

  const razonLine = lines.find((l) =>
    /\b(C\.?A\.?|S\.?A\.?|S\.?R\.?L\.?|COMPANIA|DISTRIBUIDORA|INVERSIONES|COMERCIAL)\b/i.test(l)
  );
  const razon = razonLine ? razonLine.slice(0, 80) : null;

  // 7. Acta / Registro Mercantil
  const actaLine = lines.find((l) =>
    /\b(registro\s+mercantil|tomo|acta\s+constitutiva|folio|protocolo)\b/i.test(l)
  );
  const acta = actaLine ? actaLine.slice(0, 90) : null;

  // Clasificación automática por contenido real (con respaldo por nombre)
  let type = 'rif';
  if (cuenta || telefono || /banco|pago\s*m[oó]vil|cuenta/i.test(lowerText) || /pag|ban|cta/.test(lowerName)) {
    type = 'pago';
  } else if (acta || /acta|mercantil|notar[ií]a/i.test(lowerText) || /acta|reg/.test(lowerName)) {
    type = 'acta';
  } else if ((cedula && !rif) || /c[eé]dula|identidad|nacionalidad|rep[uú]blica/i.test(lowerText) || /ced|id/.test(lowerName)) {
    type = 'cedula';
  } else if (rif || razon || /seniat|rif|contribuyente/i.test(lowerText) || /rif/.test(lowerName)) {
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
