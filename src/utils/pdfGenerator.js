import { jsPDF } from 'jspdf';

export function generateExpedientePdf(folder) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const cleanRif = (folder.rif || 'SIN_RIF').replace(/[^A-Za-z0-9]/g, '');
  const filename = `Expediente_${cleanRif}.pdf`;

  // Cabecera corporativa
  doc.setFillColor(30, 41, 59); // #1E293B
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('ComercioScan AI', 16, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Expediente Comercial Consolidado · Auditoría en Campo', 16, 22);
  doc.text(`Generado: ${new Date().toLocaleString('es-VE')}`, 16, 28);

  // Título de comercio
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(folder.name, 16, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`RIF: ${folder.rif}  |  Estado: ${folder.auditStatus || folder.status}`, 16, 53);

  // Bloque 1: Identidad, Contacto y Ubicación
  doc.setDrawColor(203, 213, 225);
  doc.line(16, 58, 194, 58);

  doc.setTextColor(29, 78, 216);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Identidad, Contacto y Ubicación', 16, 67);

  const rows = [
    ['Representante / Cédula', folder.formData?.cedula || '-'],
    ['Razón Social', folder.formData?.razon || folder.name],
    ['Número de RIF', folder.formData?.rif || folder.rif],
    ['Acta Constitutiva', folder.formData?.acta || '-'],
    ['Teléfono / Pago Móvil', folder.formData?.telefono || '-'],
    ['Correo Electrónico', folder.formData?.correo || '-'],
    ['Cuenta Bancaria (20d)', folder.formData?.cuenta || '-'],
    ['Georreferencia GPS', folder.formData?.gps || folder.coords || '-'],
  ];

  let y = 75;
  doc.setFontSize(10);
  rows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, 16, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(String(val), 70, y);
    y += 7;
  });

  // Bloque 2: Documentos digitalizados
  y += 6;
  doc.setTextColor(29, 78, 216);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`2. Documentos Digitalizados (${folder.documents.length})`, 16, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  if (folder.documents.length === 0) {
    doc.text('• Sin documentos adjuntos en este expediente.', 18, y);
    y += 7;
  } else {
    folder.documents.forEach((d) => {
      doc.text(`• ${d.name} (${d.label})`, 18, y);
      y += 6.5;
    });
  }

  // Bloque 3: Anexo Fotográfico
  y += 6;
  doc.setTextColor(29, 78, 216);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  const totalPhotos =
    (folder.photos?.fachada?.length || 0) +
    (folder.photos?.interior?.length || 0) +
    (folder.photos?.inventario?.length || 0);
  doc.text(`3. Anexo Fotográfico del Local (${totalPhotos} fotos)`, 16, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`• Fachada exterior: ${folder.photos?.fachada?.length || 0} foto(s)`, 18, y);
  y += 6.5;
  doc.text(`• Interior y exhibición: ${folder.photos?.interior?.length || 0} foto(s)`, 18, y);
  y += 6.5;
  doc.text(`• Inventario / mercancía: ${folder.photos?.inventario?.length || 0} foto(s)`, 18, y);

  // Pie de página
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Documento generado automáticamente por ComercioScan AI PWA · Verificado con georreferencia GPS.',
    16,
    284
  );

  doc.save(filename);
  return filename;
}
