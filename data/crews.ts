import { Crew } from '@/types';

export const mockCrews: Crew[] = [
  {
    id: 'CRW-001',
    name: 'Cuadrilla Alpha',
    zone: 'Zona Norte',
    observations: '',
    members: [
      { id: 'MBR-001', name: 'Carlos Méndez', role: 'Jefe de cuadrilla', hasLicense: true, licenseExpiry: '2027-06-15', status: 'activo' },
      { id: 'MBR-002', name: 'Laura Giménez', role: 'Técnico', hasLicense: false, status: 'activo' },
      { id: 'MBR-003', name: 'Martín Rojas', role: 'Técnico', hasLicense: true, licenseExpiry: '2026-12-01', status: 'activo' },
    ],
    vehicle: 'Ford Ranger - Patente AB 123 CD',
    currentVehicleId: 'VEH-001',
    status: 'activa',
    stock: [
      { id: 'STK-001', name: 'Cable UTP Cat6', quantity: 200, type: 'Cable', lastUpdated: '2026-02-09' },
      { id: 'STK-002', name: 'Conector RJ45', quantity: 50, type: 'Conector', lastUpdated: '2026-02-09' },
      { id: 'STK-003', name: 'Fuente 12V 2A', quantity: 5, type: 'Alimentación', lastUpdated: '2026-02-08' },
      { id: 'STK-004', name: 'Cámara domo IP', quantity: 2, type: 'Equipo', lastUpdated: '2026-02-07' },
      { id: 'STK-005', name: 'Switch PoE 8 puertos', quantity: 1, type: 'Equipo', lastUpdated: '2026-02-07' },
    ],
    stockHistory: [],
    memberHistory: [
      { date: '2026-01-15T08:00:00', action: 'agregado', memberName: 'Carlos Méndez', members: [{ id: 'MBR-001', name: 'Carlos Méndez', role: 'Jefe de cuadrilla', hasLicense: true, licenseExpiry: '2027-06-15', status: 'activo' }, { id: 'MBR-002', name: 'Laura Giménez', role: 'Técnico', hasLicense: false, status: 'activo' }, { id: 'MBR-003', name: 'Martín Rojas', role: 'Técnico', hasLicense: true, licenseExpiry: '2026-12-01', status: 'activo' }], changedBy: 'Admin' },
    ],
    vehicleHistory: [
      { date: '2026-02-12', vehicleId: 'VEH-001', vehicleName: 'Ford Ranger (AB 123 CD)', startTime: '08:00', changedBy: 'Admin' },
    ],
  },
  {
    id: 'CRW-002',
    name: 'Cuadrilla Beta',
    zone: 'Zona Sur',
    observations: '',
    members: [
      { id: 'MBR-004', name: 'Diego Fernández', role: 'Jefe de cuadrilla', hasLicense: true, licenseExpiry: '2027-03-20', status: 'activo' },
      { id: 'MBR-005', name: 'Ana Suárez', role: 'Técnico', hasLicense: false, status: 'activo' },
    ],
    vehicle: 'Renault Kangoo - Patente EF 456 GH',
    currentVehicleId: 'VEH-002',
    status: 'activa',
    stock: [
      { id: 'STK-006', name: 'Cable UTP Cat6', quantity: 150, type: 'Cable', lastUpdated: '2026-02-09' },
      { id: 'STK-007', name: 'Fibra óptica monomodo', quantity: 100, type: 'Cable', lastUpdated: '2026-02-08' },
      { id: 'STK-008', name: 'Fusionadora portátil', quantity: 1, type: 'Herramienta', lastUpdated: '2026-02-06' },
      { id: 'STK-009', name: 'Fuente 12V 2A', quantity: 3, type: 'Alimentación', lastUpdated: '2026-02-08' },
    ],
    stockHistory: [],
    memberHistory: [
      { date: '2026-01-20T08:00:00', action: 'agregado', memberName: 'Diego Fernández', members: [{ id: 'MBR-004', name: 'Diego Fernández', role: 'Jefe de cuadrilla', hasLicense: true, licenseExpiry: '2027-03-20', status: 'activo' }, { id: 'MBR-005', name: 'Ana Suárez', role: 'Técnico', hasLicense: false, status: 'activo' }], changedBy: 'Admin' },
    ],
    vehicleHistory: [
      { date: '2026-02-12', vehicleId: 'VEH-002', vehicleName: 'Renault Kangoo (EF 456 GH)', startTime: '08:00', changedBy: 'Admin' },
    ],
  },
  {
    id: 'CRW-003',
    name: 'Cuadrilla Gamma',
    zone: 'Zona Oeste',
    observations: 'Cuadrilla especializada en instalaciones nuevas.',
    members: [
      { id: 'MBR-006', name: 'Roberto Paz', role: 'Jefe de cuadrilla', hasLicense: true, licenseExpiry: '2026-08-10', status: 'activo' },
      { id: 'MBR-007', name: 'Sofía Torres', role: 'Técnico', hasLicense: false, status: 'activo' },
      { id: 'MBR-008', name: 'Ezequiel Luna', role: 'Ayudante', hasLicense: false, status: 'activo' },
      { id: 'MBR-009', name: 'Valentina Ruiz', role: 'Técnico', hasLicense: true, licenseExpiry: '2027-01-30', status: 'activo' },
    ],
    vehicle: 'Toyota Hilux - Patente IJ 789 KL',
    currentVehicleId: 'VEH-003',
    status: 'activa',
    stock: [
      { id: 'STK-010', name: 'Cable UTP Cat6', quantity: 300, type: 'Cable', lastUpdated: '2026-02-10' },
      { id: 'STK-011', name: 'Cámara bullet IP', quantity: 4, type: 'Equipo', lastUpdated: '2026-02-09' },
      { id: 'STK-012', name: 'Conector RJ45', quantity: 100, type: 'Conector', lastUpdated: '2026-02-10' },
      { id: 'STK-013', name: 'Soporte poste', quantity: 6, type: 'Montaje', lastUpdated: '2026-02-08' },
    ],
    stockHistory: [],
    memberHistory: [
      { date: '2026-01-10T08:00:00', action: 'agregado', memberName: 'Roberto Paz', members: [{ id: 'MBR-006', name: 'Roberto Paz', role: 'Jefe de cuadrilla', hasLicense: true, licenseExpiry: '2026-08-10', status: 'activo' }, { id: 'MBR-007', name: 'Sofía Torres', role: 'Técnico', hasLicense: false, status: 'activo' }, { id: 'MBR-008', name: 'Ezequiel Luna', role: 'Ayudante', hasLicense: false, status: 'activo' }, { id: 'MBR-009', name: 'Valentina Ruiz', role: 'Técnico', hasLicense: true, licenseExpiry: '2027-01-30', status: 'activo' }], changedBy: 'Admin' },
    ],
    vehicleHistory: [
      { date: '2026-02-12', vehicleId: 'VEH-003', vehicleName: 'Toyota Hilux (IJ 789 KL)', startTime: '08:00', changedBy: 'Admin' },
    ],
  },
];
