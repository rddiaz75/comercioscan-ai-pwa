function extractJsonFromText(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('La respuesta de la IA no contiene un objeto JSON válido.');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

const SYSTEM_PROMPT = `Eres un sistema experto de visión artificial para documentos oficiales, bancarios y mercantiles de la República Bolivariana de Venezuela y Latinoamérica (basado en DocuExtract VE).

TAREA PRINCIPAL (2 PASOS EN UNA SOLA RESPUESTA JSON PURA):
1. CLASIFICACIÓN AUTOMÁTICA ("detected_type"):
   Identifica qué tipo de documento es la imagen o PDF adjunto:
   - "rif": Comprobante de Registro Único de Información Fiscal (RIF del SENIAT).
   - "cedula": Cédula de Identidad venezolana (SAIME, V o E) o documento de identidad personal.
   - "contacto_bancario": Foto, captura de pantalla o nota con número de cuenta bancaria, datos de pago móvil, correo electrónico o número de teléfono.
   - "constitutivo": Documento Constitutivo, Acta Constitutiva, Estatutos Sociales o registro mercantil constitutivo.

2. EXTRACCIÓN SEGÚN EL TIPO DETECTADO ("data"):
   Extrae únicamente los campos visibles del documento (usa null si un campo no aparece en la imagen).

REGLAS ESPECÍFICAS PARA VENEZUELA:
1. Cédula de Identidad (SAIME - V/E):
   - "nacionalidad": "Venezolana" si es V / Venezolano(a), "Extranjera" si es E / Extranjero(a).
   - "cedula": con prefijo V- o E- (ej. "V-24.815.903" o "V-19.482.310").
   - "nombres" y "apellidos": SIEMPRE por separado en formato Title Case, nunca unidos en un solo campo.
   - "fechaNacimiento": formato DD/MM/AAAA.
   - "estadoCivil": "Soltero", "Soltera", "Casado", "Casada", "Divorciado", "Viudo", etc.
   - "fechaExpedicion": formato DD/MM/AAAA.
   - "fechaVencimiento": formato DD/MM/AAAA.

2. RIF (SENIAT):
   - "rif": formato oficial con guiones (ej. "J-12345678-9").
   - "razon": razón social o nombre completo del contribuyente.
   - "domicilio_fiscal": dirección fiscal completa exactamente como aparece en el RIF.

3. Cuenta Bancaria / Contacto ("contacto_bancario"):
   - "cuenta": 20 dígitos formateados (ej. "0102-0482-9100-0038-4712").
   - "telefono": número de teléfono o Pago Móvil.
   - "correo": correo electrónico.

4. Documento Constitutivo ("constitutivo"):
   - "acta": registro mercantil, tomo, número de expediente/protocolo.

FORMATO DE RESPUESTA OBLIGATORIO (JSON PURO, SIN MARKDOWN):
{
  "detected_type": "rif" | "cedula" | "contacto_bancario" | "constitutivo",
  "confidence": 98,
  "rawText": "transcripción fiel del texto visible en el documento",
  "data": {
    "cedula": null,
    "nombres": null,
    "apellidos": null,
    "nacionalidad": null,
    "fechaNacimiento": null,
    "estadoCivil": null,
    "fechaExpedicion": null,
    "fechaVencimiento": null,
    "rif": null,
    "razon": null,
    "domicilio_fiscal": null,
    "acta": null,
    "telefono": null,
    "correo": null,
    "cuenta": null
  }
}`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY_MISSING',
      message: 'Falta configurar GEMINI_API_KEY en las variables de entorno de Vercel.',
    });
  }

  try {
    const { imageBase64, mimeType = 'image/jpeg', fileName = 'documento.jpg' } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: 'Falta imageBase64 en la solicitud.' });
    }

    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

    const geminiResp = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Clasifica automáticamente este documento ("${fileName}") y extrae sus campos según las reglas de Venezuela en JSON puro.`,
                },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      }
    );

    if (!geminiResp.ok) {
      const errText = await geminiResp.text();
      return res.status(502).json({
        error: 'GEMINI_API_ERROR',
        status: geminiResp.status,
        details: errText,
      });
    }

    const data = await geminiResp.json();
    const rawCandidate = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = extractJsonFromText(rawCandidate);

    const typeMap = {
      cedula: 'cedula',
      rif: 'rif',
      contacto_bancario: 'pago',
      constitutivo: 'acta',
      pago: 'pago',
      acta: 'acta',
    };

    const rawType = String(parsed.detected_type || parsed.type || 'rif').toLowerCase();
    const mappedType = typeMap[rawType] || 'rif';

    const payload = parsed.data || parsed.extractedFields || {};
    const cleanFields = {};
    if (payload && typeof payload === 'object') {
      for (const [k, v] of Object.entries(payload)) {
        if (
          v !== null &&
          v !== undefined &&
          String(v).trim() !== '' &&
          String(v).toLowerCase() !== 'null'
        ) {
          cleanFields[k] = String(v).trim();
        }
      }
    }

    return res.status(200).json({
      provider: 'gemini-vision',
      type: mappedType,
      confidence: Number(parsed.confidence) || 98,
      rawText: parsed.rawText || '',
      extractedFields: cleanFields,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'OCR_CLOUD_FAILED',
      message: err?.message || 'Error procesando documento con Gemini Vision.',
    });
  }
}
