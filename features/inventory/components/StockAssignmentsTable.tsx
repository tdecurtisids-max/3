import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format, parseISO, isValid } from 'date-fns';

interface Assignment {
  productName: string;
  quantity: number;
  assignedTo: string;
  date: string;
}

interface Props {
  assignments: Assignment[];
}

// 🔥 normalizador (igual que en movimientos)
const normalize = (str: string) =>
  (str || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/-/g, "");

export const StockAssignmentsTable = ({ assignments }: Props) => {

  const [search, setSearch] = useState("");

  // 🔍 filtro inteligente
  const filteredAssignments = useMemo(() => {
    if (!search.trim()) return assignments;

    const q = normalize(search);

    return assignments.filter((a) => {
      const product = normalize(a.productName);
      const crew = normalize(a.assignedTo);

      return product.includes(q) || crew.includes(q);
    });
  }, [assignments, search]);

  return (
    <Card>
      <CardContent className="p-0">

        {/* 🔍 BUSCADOR */}
        <div className="p-2 border-b">
          <input
            placeholder="Buscar (ej: UTC-04, producto...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Producto</TableHead>
              <TableHead>Cantidad</TableHead>
              <TableHead>Cuadrilla</TableHead>
              <TableHead>Fecha</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredAssignments.map((a, i) => {

              const date = a.date ? parseISO(a.date) : null;
              const formattedDate =
                date && isValid(date)
                  ? format(date, 'dd/MM/yyyy')
                  : '-';

              return (
                <TableRow key={i}>
                  <TableCell>{a.productName || '-'}</TableCell>
                  <TableCell>{a.quantity}</TableCell>
                  <TableCell>{a.assignedTo || '-'}</TableCell>
                  <TableCell>{formattedDate}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

      </CardContent>
    </Card>
  );
};