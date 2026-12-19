function readDataUrlAsImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
    img.src = dataUrl;
  });
}

/**
 * Detecta automáticamente los bordes del documento (Cédula o RIF) sobre un fondo
 * y recorta el exceso exterior si encuentra un área clara/contrastante válida.
 * Adaptado de docuextract-ve/src/utils/imageCropUtils.ts
 */
export async function autoCropDataUrl(dataUrl) {
  try {
    const img = await readDataUrlAsImage(dataUrl);

    const sampleW = 160;
    const sampleH = Math.max(40, Math.round((img.height / img.width) * sampleW));
    const canvas = document.createElement('canvas');
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { dataUrl, wasCropped: false };

    ctx.drawImage(img, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

    const lumAt = (x, y) => {
      const i = (y * sampleW + x) * 4;
      return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    };

    let borderSum = 0;
    let borderCount = 0;
    for (let x = 0; x < sampleW; x++) {
      borderSum += lumAt(x, 0) + lumAt(x, sampleH - 1);
      borderCount += 2;
    }
    for (let y = 0; y < sampleH; y++) {
      borderSum += lumAt(0, y) + lumAt(sampleW - 1, y);
      borderCount += 2;
    }
    const bgLum = borderSum / borderCount;

    const threshold = 28;
    let minX = sampleW;
    let minY = sampleH;
    let maxX = 0;
    let maxY = 0;
    let foregroundCount = 0;

    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        if (Math.abs(lumAt(x, y) - bgLum) > threshold) {
          foregroundCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const fgRatio = foregroundCount / (sampleW * sampleH);
    const boxW = maxX - minX;
    const boxH = maxY - minY;
    const areaRatio = (boxW * boxH) / (sampleW * sampleH);

    if (fgRatio < 0.12 || areaRatio < 0.2 || areaRatio > 0.9) {
      return { dataUrl, wasCropped: false };
    }

    const padX = Math.round(sampleW * 0.02);
    const padY = Math.round(sampleH * 0.02);
    minX = Math.max(0, minX - padX);
    minY = Math.max(0, minY - padY);
    maxX = Math.min(sampleW, maxX + padX);
    maxY = Math.min(sampleH, maxY + padY);

    const sx = Math.round((minX / sampleW) * img.width);
    const sy = Math.round((minY / sampleH) * img.height);
    const sw = Math.max(20, Math.round(((maxX - minX) / sampleW) * img.width));
    const sh = Math.max(20, Math.round(((maxY - minY) / sampleH) * img.height));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = sw;
    outCanvas.height = sh;
    const oCtx = outCanvas.getContext('2d');
    if (!oCtx) return { dataUrl, wasCropped: false };

    oCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return { dataUrl: outCanvas.toDataURL('image/jpeg', 0.92), wasCropped: true };
  } catch {
    return { dataUrl, wasCropped: false };
  }
}

export function detectAutoCropInsets(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const sampleW = 160;
        const sampleH = Math.max(40, Math.round((img.height / img.width) * sampleW));
        const canvas = document.createElement('canvas');
        canvas.width = sampleW;
        canvas.height = sampleH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);

        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
        const lumAt = (x, y) => {
          const i = (y * sampleW + x) * 4;
          return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        };

        let borderSum = 0;
        let borderCount = 0;
        for (let x = 0; x < sampleW; x++) {
          borderSum += lumAt(x, 0) + lumAt(x, sampleH - 1);
          borderCount += 2;
        }
        for (let y = 0; y < sampleH; y++) {
          borderSum += lumAt(0, y) + lumAt(sampleW - 1, y);
          borderCount += 2;
        }
        const bgLum = borderSum / borderCount;

        const threshold = 28;
        let minX = sampleW;
        let minY = sampleH;
        let maxX = 0;
        let maxY = 0;
        let foregroundCount = 0;

        for (let y = 0; y < sampleH; y++) {
          for (let x = 0; x < sampleW; x++) {
            if (Math.abs(lumAt(x, y) - bgLum) > threshold) {
              foregroundCount++;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        const fgRatio = foregroundCount / (sampleW * sampleH);
        const areaRatio = ((maxX - minX) * (maxY - minY)) / (sampleW * sampleH);
        if (fgRatio < 0.12 || areaRatio < 0.2 || areaRatio > 0.9) {
          return resolve(null);
        }

        const padX = Math.round(sampleW * 0.02);
        const padY = Math.round(sampleH * 0.02);
        resolve({
          left: Math.max(0, ((minX - padX) / sampleW) * 100),
          top: Math.max(0, ((minY - padY) / sampleH) * 100),
          right: Math.min(100, ((sampleW - (maxX + padX)) / sampleW) * 100),
          bottom: Math.min(100, ((sampleH - (maxY + padY)) / sampleH) * 100),
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
