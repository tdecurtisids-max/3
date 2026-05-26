import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { STOCK_CATEGORY_LABELS } from '@/types/stock';
import { StockProduct } from '@/types/stock';
import { Package, AlertTriangle, XCircle, Search } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  products: StockProduct[];
}

const getStockBadge = (product: StockProduct) => {
  const available = product.stockTotal - product.stockAssigned;

  if (available === 0) {
    return (
      <Badge variant="destructive" className="text-[10px] font-mono">
        SIN STOCK
      </Badge>
    );
  }

  if (available <= product.stockMin) {
    return (
      <Badge className="bg-yellow-500 text-white text-[10px] font-mono">
        BAJO STOCK
      </Badge>
    );
  }

  return (
    <Badge className="bg-green-600 text-white text-[10px] font-mono">
      OK
    </Badge>
  );
};

// ======================
// 📊 STATS
// ======================
export const StockStats = ({ products }: Props) => {
  const stats = useMemo(() => ({
    total: products.length,
    sinStock: products.filter(p => (p.stockTotal - p.stockAssigned) === 0).length,
    bajoStock: products.filter(p => {
      const av = p.stockTotal - p.stockAssigned;
      return av > 0 && av <= p.stockMin;
    }).length,
  }), [products]);

  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: 'Total Productos', value: stats.total, icon: Package },
        { label: 'Sin Stock', value: stats.sinStock, icon: XCircle },
        { label: 'Bajo Stock', value: stats.bajoStock, icon: AlertTriangle },
      ].map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card>
            <CardContent className="pt-4 pb-4 px-4">
              <div className="flex items-center gap-2 mb-1">
                <s.icon className="h-4 w-4 text-primary" />
                <span className="text-xs font-mono uppercase text-muted-foreground">
                  {s.label}
                </span>
              </div>
              <p className="text-xl font-bold font-mono text-foreground">
                {s.value}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

// ======================
// 📦 TABLA CON BUSCADOR
// ======================
export const StockProductsTable = ({ products }: Props) => {
  const navigate = useNavigate();

  // 🔥 buscador
  const [search, setSearch] = useState('');

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;

    const q = search.toLowerCase();

    return products.filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        (STOCK_CATEGORY_LABELS[p.category] || '')
          .toLowerCase()
          .includes(q)
      );
    });
  }, [products, search]);

  return (
    <Card>
      <CardContent className="p-3 space-y-3">

        {/* 🔍 BUSCADOR */}
        <div className="flex items-center gap-2 border rounded-lg px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Buscar producto, código o categoría..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />
        </div>

        {/* 📊 TABLA */}
        <div className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead className="text-center">Asignados</TableHead>
                <TableHead className="text-center">Disponibles</TableHead>
                <TableHead className="text-center">Estado</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredProducts.map((p) => {
                const available = p.stockTotal - p.stockAssigned;
                const unit = p.controlType === 'metros' ? 'm' : '';

                return (
                  <TableRow
                    key={p.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/stock/${p.id}`)}
                  >
                    <TableCell className="font-mono text-xs text-primary">
                      {p.code}
                    </TableCell>

                    <TableCell className="font-medium text-sm">
                      {p.name}
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline">
                        {STOCK_CATEGORY_LABELS[p.category]}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-center">
                      {p.stockTotal}{unit}
                    </TableCell>

                    <TableCell className="text-center">
                      {p.stockAssigned}{unit}
                    </TableCell>

                    <TableCell className="text-center font-semibold">
                      {available}{unit}
                    </TableCell>

                    <TableCell className="text-center">
                      {getStockBadge(p)}
                    </TableCell>
                  </TableRow>
                );
              })}

              {filteredProducts.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-sm text-muted-foreground py-6"
                  >
                    No se encontraron productos
                  </TableCell>
                </TableRow>
              )}
            </TableBody>

          </Table>
        </div>

      </CardContent>
    </Card>
  );
};