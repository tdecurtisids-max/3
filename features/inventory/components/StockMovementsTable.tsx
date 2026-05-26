import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  STOCK_MOVEMENT_LABELS,
  StockMovementType,
  StockMovement
} from '@/types/stock';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  RotateCcw,
  Users,
  Search,
  RefreshCw
} from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

interface Props {
  movements: StockMovement[];
  onRefresh?: () => void;
}

// 🔥 NORMALIZADOR
const normalize = (str: string) =>
  (str || '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/-/g, '');

const getMovementIcon = (type: StockMovementType) => {
  switch (type) {
    case 'entrada':
      return <ArrowDownCircle className="h-4 w-4 text-green-500" />;

    case 'salida':
      return <ArrowUpCircle className="h-4 w-4 text-red-500" />;

    case 'asignacion':
      return <Users className="h-4 w-4 text-blue-500" />;

    case 'devolucion':
      return <RotateCcw className="h-4 w-4 text-indigo-500" />;

    default:
      return null;
  }
};

export const StockMovementsTable = ({
  movements,
  onRefresh
}: Props) => {
  const [search, setSearch] = useState('');

  // 🔍 FILTRO
  const filtered = useMemo(() => {
    if (!search.trim()) return movements;

    const q = normalize(search);

    return movements.filter((m: any) => {
      const crew = normalize(
        m.crews?.name ||
        m._crewName ||
        ''
      );

      const product = normalize(
        m.stock_products?.name ||
        m._productName ||
        ''
      );

      const ticket = normalize(
        m.ticketNumber?.toString() ||
        m.ticket_number?.toString() ||
        m.destination ||
        m.reference_code ||
        ''
      );

      const ot = normalize(
        m.workOrderCode ||
        m.ot_code ||
        ''
      );

      return (
        crew.includes(q) ||
        product.includes(q) ||
        ticket.includes(q) ||
        ot.includes(q)
      );
    });

  }, [movements, search]);

  return (
    <Card>
      <CardContent className="p-3 space-y-3">

        {/* 🔍 SEARCH + REFRESH */}
        <div className="flex items-center justify-between gap-2">

          <div className="flex items-center gap-2 border rounded-lg px-3 py-2 flex-1">
            <Search className="h-4 w-4 text-muted-foreground" />

            <input
              placeholder="Buscar (producto, ticket, OT...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent outline-none text-sm"
            />
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="border rounded-lg px-3 py-2 hover:bg-muted transition"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}

        </div>

        {/* 📊 TABLE */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead></TableHead>
              <TableHead>Producto</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Cantidad</TableHead>
              <TableHead>Cuadrilla</TableHead>
              <TableHead>Referencia</TableHead>
              <TableHead>Fecha</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>

            {filtered.map((m: any) => {
              const date = m.date
                ? parseISO(m.date)
                : null;

              const formattedDate =
                date && isValid(date)
                  ? format(date, 'dd/MM/yyyy')
                  : '-';

              return (
                <TableRow key={m.id}>

                  <TableCell>
                    {getMovementIcon(m.type)}
                  </TableCell>

                  <TableCell>
                    {m.stock_products?.name ||
                      m._productName ||
                      '-'}
                  </TableCell>

                  <TableCell>
                    {STOCK_MOVEMENT_LABELS[m.type] ||
                      m.type}
                  </TableCell>

                  <TableCell className="font-semibold">
                    {m.quantity}
                  </TableCell>

                  <TableCell>
                    {m.crews?.name ||
                      m._crewName ||
                      '-'}
                  </TableCell>

                  <TableCell className="font-mono text-xs">
                    {(() => {

                      const ticket =
                        m.ticketNumber ||
                        m.ticket_number ||
                        m.destination;

                      const ot =
                        m.workOrderCode ||
                        m.ot_code;

                      if (ticket && ot) {
                        return `Ticket #${ticket} - ${ot}`;
                      }

                      if (ticket) {
                        return `Ticket #${ticket}`;
                      }

                      if (ot) {
                        return ot;
                      }

                      return '-';

                    })()}
                  </TableCell>

                  <TableCell>
                    {formattedDate}
                  </TableCell>

                </TableRow>
              );
            })}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-sm text-muted-foreground py-6"
                >
                  No se encontraron movimientos
                </TableCell>
              </TableRow>
            )}

          </TableBody>
        </Table>

      </CardContent>
    </Card>
  );
};