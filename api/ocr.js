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

    const prompt = `Eres un experto en digitalización documental e identificación de documentos legales y comerciales en Venezuela y Latinoamérica.
Analiza cuidadosamente la imagen del documento ("${fileName}").

1. Identifica el tipo de documento ("type"):
   - "cedula": si es una Cédula de Identidad, DNI o documento de identidad personal.
   - "rif": si es un Registro de Información Fiscal (RIF / SENIAT) o constancia fiscal.
   - "acta": si es un Acta Constitutiva, Registro Mercantil o documento notarial/societario.
   - "pago": si es un comprobante bancario, tarjeta/datos de cuenta, Pago Móvil o factura/contacto de pago.

2. Extrae los datos reales visibles con máxima exactitud (NO inventes datos; usa null si un campo no aparece en la imagen).
   - Para Cédula de Identidad:
     * "cedula": número con prefijo (ej. "V-19.482.310" o "E-82.123.456").
     * "nombres": solo los nombres en formato Title Case (ej. "Carlos Eduardo").
     * "apellidos": solo los apellidos en formato Title Case (ej. "Mendoza Ríos").
     * "nacionalidad": "Venezolana" si dice V/Venezolano/a, "Extranjera" si dice E/Extranjero/a, o la nacionalidad visible.
     * "fechaNacimiento": fecha en formato DD/MM/YYYY.
     * "estadoCivil": "Soltero", "Soltera", "Casado", "Casada", "Divorciado", "Viudo", etc.
     * "fechaExpedicion": fecha de expedición en formato DD/MM/YYYY.
     * "fechaVencimiento": fecha de vencimiento en formato DD/MM/YYYY.
   - Para RIF / Empresa: "rif" (ej. "J-40891234-5"), "razon" (razón social completa).
   - Para Acta: "acta" (registro mercantil, tomo, número).
   - Para Pago / Contacto: "telefono", "correo", "cuenta" (20 dígitos).

Responde ÚNICAMENTE con un JSON válido con esta estructura:
{
  "type": "cedula" | "rif" | "acta" | "pago",
  "confidence": 98,
  "rawText": "transcripción fiel de todo el texto visible en el documento",
  "extractedFields": {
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
    "acta": null,
    "telefono": null,
    "correo": null,
    "cuenta": null
  }
}`;

    const geminiResp = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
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
    const parsed = JSON.parse(rawCandidate);

    const cleanFields = {};
    if (parsed.extractedFields && typeof parsed.extractedFields === 'object') {
      for (const [k, v] of Object.entries(parsed.extractedFields)) {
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
      type: parsed.type || 'rif',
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
