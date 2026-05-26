import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { useStock } from '@/context/StockContext';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

import { Input } from '@/components/ui/input';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import {
  ArrowLeft,
  Plus,
  Edit2,
  RefreshCw
} from 'lucide-react';

import {
  STOCK_CATEGORY_LABELS,
  STOCK_MOVEMENT_LABELS,
  StockMovementType,
  StockCategory
} from '@/types/stock';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const StockProductDetail = () => {

  const { id } = useParams<{ id: string }>();

  const navigate = useNavigate();

  const {
    addMovement,
    updateProduct
  } = useStock();

  const [product, setProduct] = useState<any>(null);

  const [movements, setMovements] = useState<any[]>([]);

  const [crews, setCrews] = useState<any[]>([]);

  const [movType, setMovType] =
    useState<StockMovementType>('entrada');

  const [movQty, setMovQty] = useState('');

  const [movOpen, setMovOpen] = useState(false);

  const [selectedCrew, setSelectedCrew] = useState('');

  const [crewStock, setCrewStock] =
    useState<number | null>(null);

  const [editOpen, setEditOpen] = useState(false);

  const [editName, setEditName] = useState('');

  const [editCategory, setEditCategory] =
    useState<StockCategory>('otros');

  const [editMin, setEditMin] = useState('');

  const [editDesc, setEditDesc] = useState('');

  // =========================
  // LOAD PRODUCT
  // =========================
  const loadProduct = async () => {

    const { data, error } = await supabase
      .from('stock_products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error(error);
      return;
    }

    setProduct(data);

  };

  // =========================
  // LOAD MOVEMENTS
  // =========================
  const loadMovements = async () => {

    const { data, error } = await supabase
      .from('stock_movements')
      .select(`
        *,
        crews(name)
      `)
      .eq('product_id', id)
      .order('created_at', {
        ascending: false
      });

    if (error) {
      console.error(error);
      return;
    }

    setMovements(data || []);

  };

  // =========================
  // LOAD CREWS
  // =========================
  const loadCrews = async () => {

    const { data, error } = await supabase
      .from('crews')
      .select('id, name')
      .order('name');

    if (error) {
      console.error(error);
      return;
    }

    setCrews(data || []);

  };

  // =========================
  // INITIAL LOAD
  // =========================
  useEffect(() => {

    loadProduct();
    loadMovements();
    loadCrews();

  }, [id]);

  if (!product) {

    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">
            Producto no encontrado
          </p>
        </div>
      </Layout>
    );

  }

  const available =
    Math.max(
      0,
      (product.stock || 0) -
      (product.stock_assigned || 0)
    );

  // =========================
  // ADD MOVEMENT
  // =========================
  const handleAddMovement = async () => {

    const qty = Number(movQty);

    if (!qty || qty <= 0) {

      toast.error(
        'Ingresá una cantidad válida'
      );

      return;
    }

    if (
      (
        movType === 'asignacion' ||
        movType === 'devolucion'
      ) &&
      !selectedCrew
    ) {

      toast.error(
        'Seleccioná una cuadrilla'
      );

      return;
    }

    if (
      movType === 'asignacion' &&
      qty > available
    ) {

      toast.error(
        'No hay stock suficiente'
      );

      return;
    }

    // =========================
    // DEVOLUCION VALIDAR
    // =========================
    if (movType === 'devolucion') {

      const { data } = await supabase
        .from('crew_stock')
        .select('quantity')
        .eq('crew_id', selectedCrew)
        .eq('product_id', product.id)
        .single();

      if (!data || qty > data.quantity) {

        toast.error(
          'La cuadrilla no tiene esa cantidad'
        );

        return;
      }
    }

    const crewName =
      crews.find(
        c => c.id === selectedCrew
      )?.name || '';

    // =========================
    // MOVEMENT
    // =========================
    const ok = await addMovement(
      product.id,
      movType,
      qty,
      crewName || 'Depósito',
      'Admin',
      undefined,
      selectedCrew || undefined
    );

    if (!ok) {

      toast.error(
        'No se pudo registrar el movimiento'
      );

      return;
    }

    toast.success(
      'Movimiento registrado'
    );

    setMovQty('');
    setSelectedCrew('');
    setCrewStock(null);

    setMovOpen(false);

    // REFRESH
    await loadProduct();
    await loadMovements();

  };

  // =========================
  // EDIT PRODUCT
  // =========================
  const openEdit = () => {

    setEditName(product.name);

    setEditCategory(product.category);

    setEditMin(
      String(product.stock_min || 0)
    );

    setEditDesc(
      product.description || ''
    );

    setEditOpen(true);

  };

  const handleEdit = async () => {

    await updateProduct(
      product.id,
      {
        name: editName,
        category: editCategory,
        stockMin:
          parseInt(editMin) || 0,
        description: editDesc
      }
    );

    toast.success(
      'Producto actualizado'
    );

    setEditOpen(false);

    await loadProduct();

  };

  const getMovBadge = (
    type: StockMovementType
  ) => {

    const colors: Record<
      StockMovementType,
      string
    > = {
      entrada:
        'bg-green-500/15 text-green-600',

      salida:
        'bg-red-500/15 text-red-600',

      asignacion:
        'bg-blue-500/15 text-blue-600',

      devolucion:
        'bg-indigo-500/15 text-indigo-600'
    };

    return (
      <Badge
        className={`
          ${colors[type]}
          text-[10px]
          font-mono
          border-0
        `}
      >
        {STOCK_MOVEMENT_LABELS[type]}
      </Badge>
    );

  };

  return (

    <Layout>

      <motion.div
        initial={{
          opacity: 0,
          y: 10
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        className="space-y-6"
      >

        {/* HEADER */}
        <div className="flex items-center gap-3">

          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/stock')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex-1">

            <div className="flex items-center gap-2">

              <h1 className="text-xl font-bold font-mono">
                {product.name}
              </h1>

              <Badge
                variant="outline"
                className="font-mono text-[10px]"
              >
                {product.code}
              </Badge>

            </div>

            <p className="text-sm text-muted-foreground">
              {
                STOCK_CATEGORY_LABELS[
                  product.category
                ]
              }
            </p>

          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={loadMovements}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={openEdit}
          >
            <Edit2 className="h-3.5 w-3.5 mr-1" />
            Editar
          </Button>

          {/* MOVEMENT */}
          <Dialog
            open={movOpen}
            onOpenChange={setMovOpen}
          >

            <DialogTrigger asChild>

              <Button size="sm">

                <Plus className="h-3.5 w-3.5 mr-1" />

                Movimiento

              </Button>

            </DialogTrigger>

            <DialogContent>

              <DialogHeader>

                <DialogTitle className="font-mono text-sm">
                  Registrar Movimiento
                </DialogTitle>

              </DialogHeader>

              <div className="space-y-3">

                <Select
                  value={movType}
                  onValueChange={(v: StockMovementType) => {

                    setMovType(v);

                    setSelectedCrew('');

                    setCrewStock(null);

                  }}
                >

                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>

                    <SelectItem value="entrada">
                      Entrada
                    </SelectItem>

                    <SelectItem value="salida">
                      Salida
                    </SelectItem>

                    <SelectItem value="asignacion">
                      Asignación
                    </SelectItem>

                    <SelectItem value="devolucion">
                      Devolución
                    </SelectItem>

                  </SelectContent>

                </Select>

                <Input
                  type="number"
                  min={1}
                  value={movQty}
                  onChange={(e)=>
                    setMovQty(e.target.value)
                  }
                  placeholder="Cantidad"
                />

                {(movType === 'asignacion' ||
                  movType === 'devolucion') && (

                  <div className="space-y-2">

                    <Select
                      value={selectedCrew}
                      onValueChange={async (value) => {

                        setSelectedCrew(value);

                        if (movType === 'devolucion') {

                          const { data } = await supabase
                            .from('crew_stock')
                            .select('quantity')
                            .eq('crew_id', value)
                            .eq('product_id', product.id)
                            .single();

                          setCrewStock(
                            data?.quantity || 0
                          );

                        }

                      }}
                    >

                      <SelectTrigger>

                        <SelectValue
                          placeholder="Seleccionar cuadrilla"
                        />

                      </SelectTrigger>

                      <SelectContent>

                        {crews.map(c => (

                          <SelectItem
                            key={c.id}
                            value={c.id}
                          >
                            {c.name}
                          </SelectItem>

                        ))}

                      </SelectContent>

                    </Select>

                    {movType === 'devolucion' &&
                      crewStock !== null && (

                      <p className="text-xs text-muted-foreground">
                        La cuadrilla tiene:
                        {' '}
                        {crewStock}
                      </p>

                    )}

                  </div>

                )}

                <Button
                  className="w-full"
                  onClick={handleAddMovement}
                >
                  Registrar
                </Button>

              </div>

            </DialogContent>

          </Dialog>

        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

          {[
            {
              label: 'Stock',
              value: product.stock
            },
            {
              label: 'Asignado',
              value: product.stock_assigned
            },
            {
              label: 'Disponible',
              value: available
            },
            {
              label: 'Mínimo',
              value: product.stock_min
            }
          ].map(s => (

            <Card key={s.label}>

              <CardContent className="pt-4 pb-4 px-4">

                <span className="text-[10px] font-mono uppercase text-muted-foreground">
                  {s.label}
                </span>

                <p className="text-xl font-bold font-mono">
                  {s.value}
                </p>

              </CardContent>

            </Card>

          ))}

        </div>

        {/* HISTORY */}
        <div className="space-y-2">

          <h2 className="text-lg font-semibold">
            Historial
          </h2>

          {movements.map(mov => (

            <div
              key={mov.id}
              className="border rounded-lg p-3 flex justify-between"
            >

              <div>

                <div className="flex items-center gap-2">

                  {getMovBadge(mov.type)}

                  <span className="font-medium">
                    {mov.quantity}
                  </span>

                </div>

                <div className="text-sm text-muted-foreground mt-1">

                  {mov.crews?.name ||
                    mov.destination ||
                    'Depósito'}

                </div>

                {mov.work_order_code && (

                  <div className="text-xs font-mono text-primary">
                    {mov.work_order_code}
                  </div>

                )}

              </div>

              <div className="text-right text-xs text-muted-foreground">

                {new Date(
                  mov.created_at
                ).toLocaleString()}

              </div>

            </div>

          ))}

        </div>

      </motion.div>

    </Layout>

  );

};

export default StockProductDetail;