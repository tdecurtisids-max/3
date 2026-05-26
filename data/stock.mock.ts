import { StockMovement } from "@/types/stock";

export const mockMovements: StockMovement[] = [
  {
    id: 'MOV-001',
    productId: 'PRD-001',

    type: 'salida',
    quantity: 2,

    destination: '330179',
    ticketNumber: '330179',

    workOrderCode: 'OT-0001 - UTC 04 - 4-0123',
    otId: 'uuid-ot-001',

    crewId: 'CRW-001',

    user: 'Admin',

    date: '2026-02-10T14:30:00',
  },

  {
    id: 'MOV-002',
    productId: 'PRD-001',

    type: 'entrada',
    quantity: 10,

    destination: 'Depósito',

    user: 'Admin',

    date: '2026-02-09T09:00:00',
  },

  {
    id: 'MOV-003',
    productId: 'PRD-003',

    type: 'asignacion',
    quantity: 20,

    destination: 'UTC 04',

    crewId: 'CRW-001',

    user: 'Admin',

    date: '2026-02-09T10:00:00',
  },

  {
    id: 'MOV-004',
    productId: 'PRD-004',

    type: 'salida',
    quantity: 3,

    destination: '330180',
    ticketNumber: '330180',

    workOrderCode: 'OT-0002 - UTC 02 - 3-0221',
    otId: 'uuid-ot-002',

    crewId: 'CRW-001',

    user: 'Admin',

    date: '2026-02-08T11:00:00',
  },

  {
    id: 'MOV-005',
    productId: 'PRD-005',

    type: 'entrada',
    quantity: 100,

    destination: 'Depósito',

    user: 'Admin',

    date: '2026-02-07T15:00:00',
  },

  {
    id: 'MOV-006',
    productId: 'PRD-007',

    type: 'devolucion',
    quantity: 2,

    destination: 'UTC 02',

    crewId: 'CRW-002',

    user: 'Admin',

    date: '2026-02-07T16:00:00',
  },

  {
    id: 'MOV-007',
    productId: 'PRD-004',

    type: 'salida',
    quantity: 1,

    destination: '330181',
    ticketNumber: '330181',

    workOrderCode: 'OT-0003 - UTC 03 - 2-0101',
    otId: 'uuid-ot-003',

    crewId: 'CRW-003',

    user: 'Admin',

    date: '2026-02-06T09:00:00',
  },
];