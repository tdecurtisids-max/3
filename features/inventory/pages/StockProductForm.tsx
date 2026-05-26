import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Layout } from '@/components/Layout';
import { useStock } from '@/context/StockContext';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import { Textarea } from '@/components/ui/textarea';

import {
  ArrowLeft,
  Loader2
} from 'lucide-react';

import {
  STOCK_CATEGORY_LABELS,
  StockCategory,
  StockControlType
} from '@/types/stock';

import { motion } from 'framer-motion';
import { toast } from 'sonner';

const StockProductForm = () => {

  const navigate = useNavigate();

  const {
    addProduct,
    products
  } = useStock();

  const [loading, setLoading] =
    useState(false);

  const [code, setCode] =
    useState('');

  const [name, setName] =
    useState('');

  const [category, setCategory] =
    useState<StockCategory>('otros');

  const [controlType, setControlType] =
    useState<StockControlType>('unidad');

  const [stockInitial, setStockInitial] =
    useState('');

  const [stockMin, setStockMin] =
    useState('');

  const [description, setDescription] =
    useState('');

  // =========================
  // SUBMIT
  // =========================
  const handleSubmit = async () => {

    if (loading) return;

    const cleanCode =
      code.trim().toUpperCase();

    const cleanName =
      name.trim();

    // =========================
    // VALIDACIONES
    // =========================
    if (!cleanCode) {

      toast.error(
        'El código es obligatorio'
      );

      return;
    }

    if (!cleanName) {

      toast.error(
        'El nombre es obligatorio'
      );

      return;
    }

    // =========================
    // DUPLICADOS
    // =========================
    const codeExists = products.some(
      p =>
        p.code
          ?.trim()
          .toUpperCase() === cleanCode
    );

    if (codeExists) {

      toast.error(
        'Ya existe un producto con ese código'
      );

      return;
    }

    const nameExists = products.some(
      p =>
        p.name
          ?.trim()
          .toLowerCase() ===
        cleanName.toLowerCase()
    );

    if (nameExists) {

      toast.error(
        'Ya existe un producto con ese nombre'
      );

      return;
    }

    // =========================
    // STOCK
    // =========================
    const initial =
      Math.max(
        0,
        Number(stockInitial) || 0
      );

    const min =
      Math.max(
        0,
        Number(stockMin) || 0
      );

    setLoading(true);

    try {

      const ok = await addProduct({

        code: cleanCode,

        name: cleanName,

        category,

        controlType,

        stockTotal: initial,

        stockAssigned: 0,

        stockMin: min,

        description:
          description.trim()

      });

      if (!ok) {

        toast.error(
          'No se pudo crear el producto'
        );

        return;
      }

      toast.success(
        'Producto creado correctamente'
      );

      navigate('/stock');

    } catch (err) {

      console.error(err);

      toast.error(
        'Error creando producto'
      );

    } finally {

      setLoading(false);

    }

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
        className="max-w-2xl space-y-6"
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

          <div>

            <h1 className="text-xl font-bold font-mono">
              Nuevo Producto
            </h1>

            <p className="text-sm text-muted-foreground">
              Agregar material o equipo al inventario
            </p>

          </div>

        </div>

        {/* FORM */}
        <Card>

          <CardContent className="pt-6 space-y-5">

            {/* CODIGO + NOMBRE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-1.5">

                <label className="text-[10px] font-mono uppercase text-muted-foreground">
                  Código
                </label>

                <Input
                  value={code}
                  onChange={(e)=>
                    setCode(
                      e.target.value
                    )
                  }
                  placeholder="Ej: CAM-001"
                />

              </div>

              <div className="space-y-1.5">

                <label className="text-[10px] font-mono uppercase text-muted-foreground">
                  Nombre
                </label>

                <Input
                  value={name}
                  onChange={(e)=>
                    setName(
                      e.target.value
                    )
                  }
                  placeholder="Nombre del producto"
                />

              </div>

            </div>

            {/* CATEGORIA + CONTROL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-1.5">

                <label className="text-[10px] font-mono uppercase text-muted-foreground">
                  Categoría
                </label>

                <Select
                  value={category}
                  onValueChange={(v: StockCategory)=>
                    setCategory(v)
                  }
                >

                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>

                    {(Object.keys(
                      STOCK_CATEGORY_LABELS
                    ) as StockCategory[]).map(k => (

                      <SelectItem
                        key={k}
                        value={k}
                      >
                        {
                          STOCK_CATEGORY_LABELS[k]
                        }
                      </SelectItem>

                    ))}

                  </SelectContent>

                </Select>

              </div>

              <div className="space-y-1.5">

                <label className="text-[10px] font-mono uppercase text-muted-foreground">
                  Tipo de Control
                </label>

                <Select
                  value={controlType}
                  onValueChange={(v: StockControlType)=>
                    setControlType(v)
                  }
                >

                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>

                    <SelectItem value="unidad">
                      Unidad
                    </SelectItem>

                    <SelectItem value="metros">
                      Metros
                    </SelectItem>

                  </SelectContent>

                </Select>

              </div>

            </div>

            {/* STOCK */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-1.5">

                <label className="text-[10px] font-mono uppercase text-muted-foreground">
                  Stock Inicial
                </label>

                <Input
                  type="number"
                  min={0}
                  value={stockInitial}
                  onChange={(e)=>
                    setStockInitial(
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="space-y-1.5">

                <label className="text-[10px] font-mono uppercase text-muted-foreground">
                  Stock Mínimo
                </label>

                <Input
                  type="number"
                  min={0}
                  value={stockMin}
                  onChange={(e)=>
                    setStockMin(
                      e.target.value
                    )
                  }
                />

              </div>

            </div>

            {/* DESCRIPCION */}
            <div className="space-y-1.5">

              <label className="text-[10px] font-mono uppercase text-muted-foreground">
                Descripción
              </label>

              <Textarea
                rows={4}
                value={description}
                onChange={(e)=>
                  setDescription(
                    e.target.value
                  )
                }
                placeholder="Descripción del producto..."
              />

            </div>

            {/* BUTTON */}
            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={loading}
            >

              {loading ? (

                <>

                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />

                  Guardando...

                </>

              ) : (

                'Guardar Producto'

              )}

            </Button>

          </CardContent>

        </Card>

      </motion.div>

    </Layout>

  );

};

export default StockProductForm;