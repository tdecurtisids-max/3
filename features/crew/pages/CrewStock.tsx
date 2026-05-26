import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useStock } from "@/context/StockContext";
import { Layout } from "@/components/Layout";
import { ArrowLeft, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

const CrewStock = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const { getCrew } = useApp();

  const {
    addMovement,
    fetchProducts,
    products
  } = useStock();

  const crew = getCrew(id || "");

  const [crewInventory, setCrewInventory] =
    useState<any[]>([]);

  const [showAdd, setShowAdd] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState("");

  const [qty, setQty] =
    useState<number | "">("");

  // =========================
  // INVENTARIO REAL CUADRILLA
  // =========================
  const loadCrewInventory = async () => {

    if (!crew) return;

    const { data, error } = await supabase
      .from("crew_stock")
      .select(`
        id,
        quantity,
        product_id,

        stock_products (
          id,
          name,
          code
        )
      `)
      .eq("crew_id", crew.id);

    if (error) {

      console.error(error);

      toast.error(
        "Error cargando inventario"
      );

      return;
    }

    // 🔥 STOCK REAL CUADRILLA
    const mapped = (data || []).map((p: any) => ({

      id:
        p.product_id,

      name:
        p.stock_products?.name ?? "",

      code:
        p.stock_products?.code ?? "",

      // 🔥 CANTIDAD REAL
      quantity:
        Number(p.quantity ?? 0),

      // 🔥 DISPONIBLE REAL
      available:
        Number(p.quantity ?? 0)

    }));

    setCrewInventory(mapped);
  };

  useEffect(() => {

    if (crew) {
      loadCrewInventory();
    }

  }, [crew]);

  // =========================
  // ASIGNAR MATERIAL
  // =========================
  const assignMaterial = async () => {

    if (!crew) return;

    const quantity =
      Number(qty);

    if (!selectedProduct) {

      toast.error(
        "Seleccioná un producto"
      );

      return;
    }

    if (!quantity || quantity <= 0) {

      toast.error(
        "Cantidad inválida"
      );

      return;
    }

    const product =
      products.find(
        p => p.id === selectedProduct
      );

    if (!product) {

      toast.error(
        "Producto inválido"
      );

      return;
    }

    // 🔥 STOCK GLOBAL DISPONIBLE
    const available =
      Math.max(
        product.stockTotal -
        product.stockAssigned,
        0
      );

    if (quantity > available) {

      toast.error(
        `Solo hay ${available} disponibles`
      );

      return;
    }

    // =========================
    // 🔥 ASIGNAR A CUADRILLA
    // =========================
    const ok = await addMovement(

      product.id,

      "asignacion",

      quantity,

      // destino
      crew.name,

      // usuario
      "sistema",

      // ot id
      undefined,

      // crew id
      crew.id

    );

    if (!ok) {

      toast.error(
        "Error asignando material"
      );

      return;
    }

    toast.success(
      "Material asignado correctamente"
    );

    setShowAdd(false);

    setSelectedProduct("");

    setQty("");

    await fetchProducts();

    await loadCrewInventory();
  };

  // =========================
  // 🔥 TOTAL REAL CUADRILLA
  // =========================
  const totalCrewStock =
    crewInventory.reduce(
      (acc, item) =>
        acc + Number(item.quantity || 0),
      0
    );

  if (!crew) {

    return (
      <Layout>

        <div className="flex justify-center items-center py-20">
          Cuadrilla no encontrada
        </div>

      </Layout>
    );
  }

  return (

    <Layout>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >

        <button
          onClick={() =>
            navigate(`/cuadrillas/${crew.id}`)
          }
          className="flex items-center gap-2 mb-6"
        >

          <ArrowLeft size={16} />

          {crew.name}

        </button>

        <div className="flex justify-between items-start mb-6">

          <div>

            <h1 className="text-2xl font-semibold">
              Materiales de {crew.name}
            </h1>

            {/* 🔥 TOTAL REAL */}
            <p className="text-sm text-muted-foreground mt-1">
              Total materiales asignados:
              {" "}
              <span className="font-semibold text-primary">
                {totalCrewStock}
              </span>
            </p>

          </div>

          <button
            onClick={() =>
              setShowAdd(!showAdd)
            }
            className="flex items-center gap-2 bg-primary text-white px-3 py-2 rounded"
          >

            <Plus size={14} />

            Asignar material

          </button>

        </div>

        {showAdd && (

          <div className="border rounded-lg p-4 mb-6 space-y-3 bg-card">

            <select
              value={selectedProduct}
              onChange={e =>
                setSelectedProduct(
                  e.target.value
                )
              }
              className="w-full border p-2 rounded bg-white text-black"
            >

              <option value="">
                Seleccionar producto
              </option>

              {products.map(p => {

                const available =
                  Math.max(
                    p.stockTotal -
                    p.stockAssigned,
                    0
                  );

                return (

                  <option
                    key={p.id}
                    value={p.id}
                  >

                    {p.code}
                    {" - "}
                    {p.name}
                    {" "}
                    (Disponible {available})

                  </option>

                );

              })}

            </select>

            <input
              type="number"
              min={1}
              value={qty}
              onChange={e =>
                setQty(
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full border p-2 rounded bg-white text-black"
              placeholder="Cantidad"
            />

            <button
              onClick={assignMaterial}
              className="bg-primary text-white px-4 py-2 rounded"
            >

              Confirmar

            </button>

          </div>

        )}

        <div className="border rounded-lg overflow-hidden">

          <table className="w-full text-sm">

            <thead>

              <tr className="border-b">

                <th className="px-4 py-3 text-left">
                  Código
                </th>

                <th className="px-4 py-3 text-left">
                  Producto
                </th>

                <th className="px-4 py-3 text-right">
                  Cantidad
                </th>

              </tr>

            </thead>

            <tbody>

              {crewInventory.map(p => (

                <tr
                  key={p.id}
                  className="border-b"
                >

                  <td className="px-4 py-3">
                    {p.code}
                  </td>

                  <td className="px-4 py-3">
                    {p.name}
                  </td>

                  <td className="px-4 py-3 text-right font-semibold">
                    {p.quantity}
                  </td>

                </tr>

              ))}

              {crewInventory.length === 0 && (

                <tr>

                  <td
                    colSpan={3}
                    className="text-center py-6 text-muted-foreground"
                  >

                    Esta cuadrilla no tiene materiales asignados

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </motion.div>

    </Layout>
  );
};

export default CrewStock;