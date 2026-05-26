export type StockCategory =
  | 'camaras'
  | 'cables'
  | 'conectores'
  | 'rf'
  | 'energia'
  | 'otros';

export type StockControlType =
  | 'unidad'
  | 'metros';

export type StockMovementType =
  | 'entrada'
  | 'salida'
  | 'asignacion'
  | 'devolucion';

export type StockStatusFilter =
  | 'con_stock'
  | 'sin_stock'
  | 'bajo_stock';

// =========================
// LABELS
// =========================
export const STOCK_CATEGORY_LABELS: Record<
  StockCategory,
  string
> = {
  camaras: 'Cámaras',
  cables: 'Cables',
  conectores: 'Conectores',
  rf: 'RF',
  energia: 'Energía',
  otros: 'Otros',
};

export const STOCK_MOVEMENT_LABELS: Record<
  StockMovementType,
  string
> = {
  entrada: 'Entrada',
  salida: 'Salida / Uso',
  asignacion: 'Asignación a cuadrilla',
  devolucion: 'Devolución',
};

// =========================
// PRODUCTO
// =========================
export interface StockProduct {
  id: string;

  code: string;

  name: string;

  category: StockCategory;

  controlType: StockControlType;

  stockTotal: number;

  stockAssigned: number;

  stockMin: number;

  description: string;

  createdAt: string;
}

// =========================
// MOVIMIENTOS
// =========================
export interface StockMovement {
  id: string;

  productId: string;

  type: StockMovementType;

  quantity: number;

  destination: string;

  user: string;

  date: string;

  otId?: string;

  crewId?: string;

  // 🔥 NUEVOS
  ticketNumber?: string;

  workOrderCode?: string;

  ticket_number?: string;

  ot_code?: string;

  // joins
  _productName?: string;

  _productCode?: string;

  _crewName?: string;
}

// =========================
// ASIGNACIONES
// =========================
export interface StockAssignment {
  productId: string;

  productName: string;

  quantity: number;

  assignedTo: string;

  type: string;

  date: string;
}