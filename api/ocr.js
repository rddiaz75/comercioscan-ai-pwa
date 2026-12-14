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

    const prompt = `Analiza este documento o foto comercial ("${fileName}") y extrae todos los datos visibles con máxima precisión.
Responde ÚNICAMENTE con un JSON válido con esta estructura exacta (usa null para campos no presentes en el documento):
{
  "type": "cedula" | "rif" | "acta" | "pago",
  "confidence": 98,
  "rawText": "transcripción completa del texto visible en el documento",
  "extractedFields": {
    "cedula": "ej. V-19.482.310",
    "nombres": "ej. Carlos Eduardo",
    "apellidos": "ej. Mendoza Ríos",
    "nacionalidad": "ej. Venezolana",
    "fechaNacimiento": "DD/MM/YYYY",
    "estadoCivil": "Soltero | Casado | Divorciado | Viudo",
    "fechaExpedicion": "DD/MM/YYYY",
    "fechaVencimiento": "DD/MM/YYYY",
    "rif": "ej. J-40891234-5",
    "razon": "Razón social de la empresa",
    "acta": "Datos de registro mercantil, tomo, número",
    "telefono": "ej. +58 414-8291044",
    "correo": "correo@empresa.com",
    "cuenta": "20 dígitos formateados"
  }
}`;

    const geminiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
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
          },
        }),
      }
    );

    if (!geminiResp.ok) {
      const errText = await geminiResp.text();
      return res.status(502).json({
        error: 'GEMINI_API_ERROR',
        details: errText,
      });
    }

    const data = await geminiResp.json();
    const rawCandidate = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawCandidate);

    // Limpiar nulos de extractedFields
    const cleanFields = {};
    if (parsed.extractedFields && typeof parsed.extractedFields === 'object') {
      for (const [k, v] of Object.entries(parsed.extractedFields)) {
        if (v !== null && v !== undefined && String(v).trim() !== '' && String(v).toLowerCase() !== 'null') {
          cleanFields[k] = String(v).trim();
        }
      }
    }

    return res.status(200).json({
      provider: 'gemini-vision',
      type: parsed.type || 'rif',
      confidence: Number(parsed.confidence) || 97,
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
