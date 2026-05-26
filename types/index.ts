// ─────────────────────────────────────────────────────────────
// TICKET STATUS — flujo único y canónico
// ─────────────────────────────────────────────────────────────
export type TicketStatus =
  | 'pendiente_asignacion'
  | 'asignado'
  | 'en_ejecucion'
  | 'aplazado'
  | 'en_revision'
  | 'cerrado';

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  pendiente_asignacion: 'Pendiente de asignación',
  asignado: 'Asignado',
  en_ejecucion: 'En ejecución',
  aplazado: 'Aplazado',
  en_revision: 'En revisión',
  cerrado: 'Cerrado',
};

// Alias retro-compatible (algunos componentes lo importan así)
export const STATUS_LABELS = TICKET_STATUS_LABELS;

// Transiciones válidas: from -> to[]
export const VALID_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  pendiente_asignacion: ['asignado'],
  asignado: ['en_ejecucion'],
  en_ejecucion: ['en_revision', 'aplazado'],
  aplazado: ['en_ejecucion'],
  en_revision: ['cerrado', 'en_ejecucion'],
  cerrado: [],
};

export const canTransition = (from: TicketStatus, to: TicketStatus): boolean =>
  VALID_TRANSITIONS[from]?.includes(to) ?? false;

// ─────────────────────────────────────────────────────────────
export type WorkType = 'asistencia' | 'mantenimiento';
export type ConnectionType = 'RF' | 'FO';
export type PriorityLevel = 'baja' | 'media' | 'alta' | 'critica';

// CrewWorkStatus quedó como espejo del estado del ticket cuando hay cuadrilla
export type CrewWorkStatus = 'asignado' | 'en_ejecucion' | 'aplazado' | 'en_revision' | 'cerrado';

export type WorkDoneType = 'reparacion' | 'cambio_equipo' | 'ajuste' | 'sin_solucion' | 'mantenimiento_preventivo' | 'otro';

export type CameraStatus = 'operativa' | 'caida' | 'en_mantenimiento';

export const CAMERA_STATUS_LABELS: Record<CameraStatus, string> = {
  operativa: 'Operativa',
  caida: 'Caída',
  en_mantenimiento: 'En Mantenimiento',
};

// ── Camera ──
export interface Camera {
  id: string;
  codigo: string;
  cvv: string;
  url: string;
  domicilio: string;
  latitud: number | null;
  longitud: number | null;
  estado: string;
  motivo: string;
  tipo: string;
  tecnologia: string;
  modelo: string;
  fecha_instalacion: string | null;
  micro_sd: string | boolean;
  camion: string | boolean;
  ip: string;
  fo: string | boolean;
  mac: string;
  link_cao: string;
  mantenimiento: string | boolean;
  fecha_ultimo_mantenimiento: string | null;
  observaciones: string;
  ot_camara: string;
  modelo_camara: string;
  numero_serie: string;
  created_at?: string;
}

export interface CameraChangeRecord {
  date: string;
  field: string;
  oldValue: string;
  newValue: string;
  changedBy: string;
}

export interface StockItem {
  id: string;
  name: string;
  quantity: number;
  type: string;
  lastUpdated: string;
}

export interface StockUsage {
  ticketId: string;
  itemId: string;
  itemName: string;
  quantityUsed: number;
  date: string;
}

// Re-export para módulos legacy
export type { StockMovement } from './stock';

export interface CrewMember {
  id: string;
  name: string;
  dni?: string;
  role: string;
  hasLicense: boolean;
  licenseExpiry?: string;
  status: 'activo' | 'inactivo';
}

export type CrewStatus = 'activa' | 'inactiva';

export type MemberChangeAction = 'agregado' | 'quitado' | 'editado';

export interface MemberChangeRecord {
  date: string;
  action: MemberChangeAction;
  memberName: string;
  members: CrewMember[];
  changedBy: string;
}

export interface VehicleAssignmentRecord {
  date: string;
  vehicleId: string;
  vehicleName: string;
  startTime: string;
  endTime?: string;
  changedBy: string;
}

export interface Vehicle {
  id: string;
  interno: string;
  patente: string;
  marca: string;
  modelo: string;
  estado: 'activo' | 'taller' | 'fuera_de_servicio';
  kmActuales: number;
  proximoService: string;
  equipamiento: string[];
}

export const VEHICLE_STATUS_LABELS: Record<Vehicle['estado'], string> = {
  activo: 'Activo',
  taller: 'En Taller',
  fuera_de_servicio: 'Fuera de Servicio',
};

export interface Crew {
  id: string;
  code?: string;
  name: string;
  zone?: string;
  observations?: string;
  members: CrewMember[];
  vehicle: string;
  currentVehicleId?: string;
  status: CrewStatus;
  stock: StockItem[];
  stockHistory: StockUsage[];
  memberHistory: MemberChangeRecord[];
  vehicleHistory: VehicleAssignmentRecord[];
}

// ─────────────────────────────────────────────────────────────
// WorkResult — resultado del trabajo de la cuadrilla (cierre)
// ─────────────────────────────────────────────────────────────
export interface WorkResultMaterial {
  productId: string;
  itemName?: string;
  quantity: number;
}

export interface WorkResult {
  // Nuevos campos del cierre
  tasks: string[];
  materials: WorkResultMaterial[];
  notes: string;
  description?: string;
  // Campos legacy mantenidos para compatibilidad
  observation?: string;
  workDone?: WorkDoneType;
  files?: { name: string; url: string; type: string }[];
  materialsUsed?: { itemId: string; itemName: string; quantity: number }[];
  completedAt?: string;
}

export interface TicketCrewAssignment {
  crewId: string;
  crewWorkStatus?: CrewWorkStatus;
  assignedAt: string;
  postponeReason?: string;
  workResult?: WorkResult;
}

export interface Ticket {
  id: string;
  code?: string;
  numero?: string;
  createdAt: string;
  status: TicketStatus;
  workType: WorkType;
  scheduleGroup?: ScheduleGroup | string;
  camera: Camera;
  problemType: string;
  problemDescription: string;
  priority: PriorityLevel;
assignedCrew?: string;
assignedDate?: string;
crewAssignment?: TicketCrewAssignment;
  // Campos opcionales de cierre cargados desde DB
  workTasks?: string[];
  workMaterials?: WorkResultMaterial[];
  workNotes?: string;
  postponeReason?: string;
  finishedAt?: string;
  closedAt?: string;
}

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  asistencia: 'Asistencia',
  mantenimiento: 'Mantenimiento',
};

export const CREW_WORK_STATUS_LABELS: Record<CrewWorkStatus, string> = {
  asignado: 'Asignado',
  en_ejecucion: 'En Ejecución',
  aplazado: 'Aplazado',
  en_revision: 'En Revisión',
  cerrado: 'Cerrado',
};

export const WORK_DONE_LABELS: Record<WorkDoneType, string> = {
  reparacion: 'Reparación',
  cambio_equipo: 'Cambio de equipo',
  ajuste: 'Ajuste',
  sin_solucion: 'Sin solución',
  mantenimiento_preventivo: 'Mantenimiento preventivo',
  otro: 'Otro',
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  critica: 'Crítica',
};

// ─────────────────────────────────────────────────────────────
// Schedule groups (planificación / agenda)
// ─────────────────────────────────────────────────────────────
export type ScheduleGroup =
  | 'hoy'
  | 'proxima_semana'
  | 'proximo_mes'
  | 'visita_cafayate'
  | 'visita_jv_gonzalez'
  | 'visita_tartagal'
  | 'visita_metan'
  | 'visita_oran';

export const SCHEDULE_GROUP_LABELS: Record<ScheduleGroup, string> = {
  hoy: 'Hoy',
  proxima_semana: 'Próxima semana',
  proximo_mes: 'Próximo mes',
  visita_cafayate: 'Visita Cafayate',
  visita_jv_gonzalez: 'Visita J.V. González',
  visita_tartagal: 'Visita Tartagal',
  visita_metan: 'Visita Metán',
  visita_oran: 'Visita Orán',
};

export const SCHEDULE_GROUP_OPTIONS: { value: ScheduleGroup; label: string }[] = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'proxima_semana', label: 'Próxima semana' },
  { value: 'proximo_mes', label: 'Próximo mes' },
  { value: 'visita_cafayate', label: 'Visita Cafayate' },
  { value: 'visita_jv_gonzalez', label: 'Visita J.V. González' },
  { value: 'visita_tartagal', label: 'Visita Tartagal' },
  { value: 'visita_metan', label: 'Visita Metán' },
  { value: 'visita_oran', label: 'Visita Orán' },
];

export const PROBLEM_TYPES = [
  'Sin señal',
  'Imagen borrosa',
  'Cámara offline',
  'Fallo de conexión',
  'Problema de alimentación',
  'Vandalismo',
  'Fallo mecánico',
  'Otro',
];

// ── Work Order (OT) Types ──
export type OTActivityType = 'instalacion' | 'asistencia' | 'retiro';

export interface OTActivityDetail {
  type: OTActivityType;
  subItems: string[];
  observations: string;
}

export interface OTEquipmentInstalled {
  tipo: 'Fija' | 'PTZ' | '';
  ip: string;
  tecnologia: string;
  modelo: string;
  infrarrojo: boolean;
  numeroSerie: string;
}

export interface OTEquipmentRemoved {
  tipo: string;
  tecnologia: string;
  mac: string;
  numeroSerie: string;
}

export interface OTLinkInstalled {
  ip: string;
  modelo: string;
  mac: string;
  panel: string;
}

export interface OTLinkRemoved {
  modelo: string;
}

export interface OTTaskChecklist {
  [key: string]: boolean;
}

export interface OTMaterials {
  [key: string]: number;
}

export interface WorkOrder {
  id: string;
  code?: string;
  ticketId: string;
  crewId: string;
  proyecto: string;
  empresa: string;
  fechaImpresion: string;
  salidaVehicular: string;
  horaSalida: string;
  herramientaEscalera: boolean;
  activity: OTActivityDetail;
  equipmentInstalled: OTEquipmentInstalled;
  equipmentRemoved: OTEquipmentRemoved;
  linkInstalled: OTLinkInstalled;
  linkRemoved: OTLinkRemoved;
  taskChecklist: OTTaskChecklist;
  materials: OTMaterials;
  observacionesGenerales: string;
  fechaTarea: string;
  horaInicio: string;
  duracionTotal: string;
  policiaPresente: boolean;
  firmaTecnico1: string;
  firmaTecnico2: string;
  firmaAnalista: string;
  firmaPolicial: string;
  createdAt: string;
}

export const OT_ACTIVITY_INSTALACION_ITEMS = ['Caja estanco', 'Cámara', 'Switch', 'Enlace'];
export const OT_ACTIVITY_ASISTENCIA_ITEMS = ['Enlace', 'Cámara', 'Switch', 'Otro'];
export const OT_ACTIVITY_RETIRO_ITEMS = ['Enlace', 'Cámara Huawei', 'Cámara ZTE', 'Cámara Hikvision', 'Caja estanco'];

export const OT_TASK_CHECKLIST_ITEMS = [
  'Cambio equipo RF', 'Patch enlace', 'Cambio de POE', 'Cambio de IP',
  'Cambio transformador', 'Patch cámara', 'Cambio de cámara', 'Cambio SD',
  'Reinicio RF', 'Reinicio cámara', 'Térmica baja', 'Configuración RF',
  'Alineación', 'Cambio SINTENAX', 'Cambio térmica', 'Configuración cámara',
  'Vandalizada', 'Sin energía', 'Poste caído', 'Cambio de Switch',
];

export const OT_MATERIAL_ITEMS = [
  'Cable UTP cámara', 'Ficha RJ45', 'Precintos', 'Fuente 12v', 'Fuente 24v',
  'POE 48v', 'Fleje', 'Hebilla', 'Brackets', 'Zapatilla', 'Térmica',
  'SINTENAX', 'Equipo RF', 'Cable UTP RF', 'POE RF',
];
