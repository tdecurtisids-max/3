import jsPDF from 'jspdf';

interface OTPdfData {
  id: string;
  proyecto: string;
  empresa: string;
  fechaImpresion: string;
  ticketNumero: string;
  cuadrilla: string;
  camara: string;
  domicilio: string;
  gps: string;
  vehiculo: string;
  integrantes: { name: string; role: string }[];
  salidaVehicular: string;
  horaSalida: string;
  herramientaEscalera: boolean;
  activityType: string;
  activitySubItems: string[];
  activityObservations: string;
  equipmentInstalled: Record<string, any>;
  equipmentRemoved: Record<string, any>;
  linkInstalled: Record<string, any>;
  linkRemoved: Record<string, any>;
  tasksCompleted: string[];
  materialsUsed: { name: string; qty: number }[];
  observacionesGenerales: string;
  fechaTarea: string;
  horaInicio: string;
  duracionMinutos: number;
  policiaPresente: string;
  firmaTecnico1: string;
  firmaTecnico2: string;
  firmaAnalista: string;
  firmaPolicial: string;
}

export function generateOTPdf(data: OTPdfData): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 190;
  let y = 15;
  const lh = 6; // line height
  const margin = 10;

  const addTitle = (text: string) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(30, 58, 95);
    doc.setTextColor(255, 255, 255);
    doc.rect(margin, y, W, 7, 'F');
    doc.text(text, margin + 3, y + 5);
    y += 9;
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
  };

  const addRow = (label: string, value: string) => {
    if (y > 270) { doc.addPage(); y = 15; }
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text(label, margin + 2, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.text(value || '—', margin + 50, y + 4);
    y += lh;
  };

  const addCheck = (label: string, checked: boolean) => {
    if (y > 270) { doc.addPage(); y = 15; }
    doc.setFontSize(8);
    doc.text(`${checked ? '☑' : '☐'} ${label}`, margin + 2, y + 4);
    y += 5;
  };

  // ── Header ──
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`ORDEN DE TRABAJO — ${data.id}`, margin, y);
  y += 8;

  // ── 1. Encabezado ──
  addTitle('1. ENCABEZADO');
  addRow('Proyecto:', data.proyecto);
  addRow('Empresa:', data.empresa);
  addRow('Nº Ticket:', data.ticketNumero);
  addRow('Fecha impresión:', data.fechaImpresion);
  addRow('Cuadrilla:', data.cuadrilla);
  addRow('Cámara:', data.camara);
  addRow('Dirección:', data.domicilio);
  addRow('GPS:', data.gps);
  y += 3;

  // ── 2. Datos de salida ──
  addTitle('2. DATOS DE SALIDA');
  addRow('Nº Salida Vehicular:', data.salidaVehicular);
  addRow('Hora salida:', data.horaSalida);
  addRow('Vehículo:', data.vehiculo);
  addRow('Escalera:', data.herramientaEscalera ? 'Sí' : 'No');
  data.integrantes.forEach((m, i) => {
    addRow(`Técnico ${i + 1}:`, `${m.name} (${m.role})`);
  });
  y += 3;

  // ── 3. Actividad ──
  addTitle('3. ACTIVIDAD REALIZADA');
  addRow('Tipo:', data.activityType);
  addRow('Sub-items:', data.activitySubItems.join(', '));
  if (data.activityObservations) addRow('Observaciones:', data.activityObservations);
  y += 3;

  // ── 4. Equipo cámara ──
  addTitle('4. DATOS DE EQUIPO — CÁMARA');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('Instalado:', margin + 2, y + 4); y += lh;
  doc.setFont('helvetica', 'normal');
  const ei = data.equipmentInstalled;
  addRow('Tipo:', ei.tipo || '');
  addRow('IP:', ei.ip || '');
  addRow('Tecnología:', ei.tecnologia || '');
  addRow('Modelo:', ei.modelo || '');
  addRow('Nº Serie:', ei.numeroSerie || '');
  addRow('Infrarrojo:', ei.infrarrojo ? 'Sí' : 'No');

  const er = data.equipmentRemoved;
  if (er.tipo || er.numeroSerie) {
    doc.setFont('helvetica', 'bold');
    doc.text('Retirado:', margin + 2, y + 4); y += lh;
    doc.setFont('helvetica', 'normal');
    addRow('Tipo:', er.tipo || '');
    addRow('Tecnología:', er.tecnologia || '');
    addRow('MAC:', er.mac || '');
    addRow('Nº Serie:', er.numeroSerie || '');
  }
  y += 3;

  // ── 5. Enlace ──
  if (y > 230) { doc.addPage(); y = 15; }
  addTitle('5. DATOS DE ENLACE');
  const li = data.linkInstalled;
  addRow('IP:', li.ip || '');
  addRow('Modelo:', li.modelo || '');
  addRow('MAC:', li.mac || '');
  addRow('Panel:', li.panel || '');
  if (data.linkRemoved.modelo) {
    doc.setFont('helvetica', 'bold');
    doc.text('Retirado:', margin + 2, y + 4); y += lh;
    doc.setFont('helvetica', 'normal');
    addRow('Modelo:', data.linkRemoved.modelo);
  }
  y += 3;

  // ── 6. Tareas ──
  if (data.tasksCompleted.length > 0) {
    if (y > 230) { doc.addPage(); y = 15; }
    addTitle('6. TAREAS REALIZADAS');
    data.tasksCompleted.forEach(t => addCheck(t, true));
    y += 3;
  }

  // ── 7. Materiales ──
  if (data.materialsUsed.length > 0) {
    if (y > 230) { doc.addPage(); y = 15; }
    addTitle('7. MATERIALES UTILIZADOS');
    data.materialsUsed.forEach(m => addRow(m.name, String(m.qty)));
    y += 3;
  }

  // ── 8. Observaciones ──
  if (data.observacionesGenerales) {
    if (y > 250) { doc.addPage(); y = 15; }
    addTitle('8. OBSERVACIONES GENERALES');
    doc.setFontSize(8);
    const lines = doc.splitTextToSize(data.observacionesGenerales, W - 4);
    doc.text(lines, margin + 2, y + 4);
    y += lines.length * 4 + 5;
  }

  // ── 9. Finalización ──
  if (y > 250) { doc.addPage(); y = 15; }
  addTitle('9. DATOS DE FINALIZACIÓN');
  addRow('Fecha tarea:', data.fechaTarea);
  addRow('Hora inicio:', data.horaInicio);
  const h = Math.floor(data.duracionMinutos / 60);
  const m = data.duracionMinutos % 60;
  addRow('Duración total:', `${h}h ${m}m`);
  y += 3;

  // ── 10. Personal ──
  addTitle('10. PERSONAL PRESENTE');
  addRow('Policía presente:', data.policiaPresente || 'No');
  y += 3;

  // ── 11. Firmas ──
  if (y > 240) { doc.addPage(); y = 15; }
  addTitle('11. FIRMAS');
  addRow('Técnico 1:', data.firmaTecnico1);
  addRow('Técnico 2:', data.firmaTecnico2);
  addRow('Analista Responsable:', data.firmaAnalista);
  if (data.policiaPresente) addRow('Personal Policial:', data.firmaPolicial);

  return doc;
}
