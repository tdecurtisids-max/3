import { useEffect, useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

const normalize = (str: string) =>
  (str || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/-/g, "");

const StockMovements = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [crews, setCrews] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [type, setType] = useState("entrada");
  const [productId, setProductId] = useState("");
  const [crewId, setCrewId] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [filterCrewId, setFilterCrewId] = useState("all");

  const [search, setSearch] = useState("");

  // ======================
  // LOAD PRODUCTS
  // ======================
  const loadProducts = async () => {
    const { data, error } = await supabase
      .from("stock_products")
      .select("*")
      .order("name");

    if (error) {
      console.error(error);
      return;
    }

    setProducts(data || []);
  };

  // ======================
  // LOAD CREWS
  // ======================
  const loadCrews = async () => {
    const { data, error } = await supabase
      .from("crews")
      .select("*")
      .order("name");

    if (error) {
      console.error(error);
      return;
    }

    setCrews(data || []);
  };

  // ======================
  // LOAD MOVEMENTS
  // ======================
  const loadMovements = async () => {
    setLoading(true);

    let query = supabase
      .from("stock_movements")
      .select(`
        *,
        crews(name),
        stock_products(name, code)
      `)
      .order("created_at", {
        ascending: false,
      })
      .limit(1000);

    if (filterCrewId !== "all") {
      query = query.eq("crew_id", filterCrewId);
    }

    const { data, error } = await query;

    if (error) {
      console.error(error);
      toast.error("Error cargando movimientos");
      setLoading(false);
      return;
    }

    setMovements(data || []);
    setLoading(false);
  };

  // ======================
  // INITIAL LOAD
  // ======================
  useEffect(() => {
    loadProducts();
    loadCrews();
    loadMovements();
  }, []);

  // ======================
  // FILTER CHANGE
  // ======================
  useEffect(() => {
    loadMovements();
  }, [filterCrewId]);

  // ======================
  // AUTO REFRESH
  // ======================
  useEffect(() => {
    const interval = setInterval(() => {
      loadMovements();
    }, 10000);

    return () => clearInterval(interval);
  }, [filterCrewId]);

  // ======================
  // FILTER SEARCH
  // ======================
  const filteredMovements = useMemo(() => {
    if (!search.trim()) {
      return movements;
    }

    const q = normalize(search);

    return movements.filter((m) => {
      const crew = normalize(
        m.crews?.name || ""
      );

      const product = normalize(
        m.stock_products?.name || ""
      );

      const ot = normalize(
        m.work_order_code || ""
      );

      const ticket = normalize(
        m.ticket_number?.toString() ||
          m.destination ||
          ""
      );

      return (
        crew.includes(q) ||
        product.includes(q) ||
        ot.includes(q) ||
        ticket.includes(q)
      );
    });
  }, [movements, search]);

  // ======================
  // SUBMIT
  // ======================
  const handleSubmit = async () => {
    if (!productId) {
      return toast.error(
        "Seleccioná un producto"
      );
    }

    if (quantity <= 0) {
      return toast.error(
        "Cantidad inválida"
      );
    }

    const product = products.find(
      (p) => p.id === productId
    );

    if (!product) {
      return toast.error(
        "Producto inválido"
      );
    }

    try {
      // ======================
      // ENTRADA
      // ======================
      if (type === "entrada") {
        await supabase
          .from("stock_movements")
          .insert({
            product_id: productId,
            quantity,
            type: "entrada",
            user: "sistema",
          });

        await supabase
          .from("stock_products")
          .update({
            stock:
              Number(product.stock) +
              quantity,
          })
          .eq("id", productId);

        toast.success("Stock agregado");
      }

      // ======================
      // SALIDA
      // ======================
      if (type === "salida") {
        const available =
          Number(product.stock) -
          Number(
            product.stock_assigned || 0
          );

        if (available < quantity) {
          return toast.error(
            "Stock insuficiente"
          );
        }

        await supabase
          .from("stock_movements")
          .insert({
            product_id: productId,
            quantity,
            type: "salida",
            user: "sistema",
          });

        await supabase
          .from("stock_products")
          .update({
            stock:
              Number(product.stock) -
              quantity,
          })
          .eq("id", productId);

        toast.success(
          "Producto retirado"
        );
      }

      // ======================
      // ASIGNACION
      // ======================
      if (type === "asignar") {
        if (!crewId) {
          return toast.error(
            "Seleccioná cuadrilla"
          );
        }

        const available =
          Number(product.stock) -
          Number(
            product.stock_assigned || 0
          );

        if (quantity > available) {
          return toast.error(
            "Sin stock"
          );
        }

        await supabase
          .from("stock_movements")
          .insert({
            product_id: productId,
            crew_id: crewId,
            quantity,
            type: "asignacion",
            destination: "cuadrilla",
            user: "sistema",
          });

        await supabase
          .from("stock_products")
          .update({
            stock_assigned:
              Number(
                product.stock_assigned || 0
              ) + quantity,
          })
          .eq("id", productId);

        const { data: crewStock } =
          await supabase
            .from("crew_stock")
            .select("*")
            .eq("crew_id", crewId)
            .eq("product_id", productId);

        if (crewStock?.length) {
          await supabase
            .from("crew_stock")
            .update({
              quantity:
                Number(
                  crewStock[0].quantity || 0
                ) + quantity,
            })
            .eq("id", crewStock[0].id);
        } else {
          await supabase
            .from("crew_stock")
            .insert({
              crew_id: crewId,
              product_id: productId,
              quantity,
            });
        }

        toast.success(
          "Asignado a cuadrilla"
        );
      }

      // ======================
      // DEVOLUCION
      // ======================
      if (type === "devolucion") {
        if (!crewId) {
          return toast.error(
            "Seleccioná cuadrilla"
          );
        }

        const { data: crewStock } =
          await supabase
            .from("crew_stock")
            .select("*")
            .eq("crew_id", crewId)
            .eq("product_id", productId);

        if (
          !crewStock?.length ||
          crewStock[0].quantity < quantity
        ) {
          return toast.error(
            "La cuadrilla no tiene esa cantidad"
          );
        }

        await supabase
          .from("stock_movements")
          .insert({
            product_id: productId,
            crew_id: crewId,
            quantity,
            type: "devolucion",
            user: "sistema",
          });

        await supabase
          .from("stock_products")
          .update({
            stock_assigned: Math.max(
              Number(
                product.stock_assigned || 0
              ) - quantity,
              0
            ),
          })
          .eq("id", productId);

        await supabase
          .from("crew_stock")
          .update({
            quantity: Math.max(
              Number(
                crewStock[0].quantity || 0
              ) - quantity,
              0
            ),
          })
          .eq("id", crewStock[0].id);

        toast.success("Devuelto");
      }

      // RESET
      setQuantity(1);
      setProductId("");
      setCrewId("");

      await loadProducts();
      await loadMovements();

    } catch (err) {
      console.error(err);
      toast.error("Error general");
    }
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto space-y-4">

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Movimiento de Inventario
          </h1>

          <button
            onClick={loadMovements}
            className="border rounded-lg p-2 hover:bg-muted transition"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>

        <input
          placeholder="Buscar OT, ticket, producto..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          className="w-full border p-2 rounded"
        />

        <select
          value={filterCrewId}
          onChange={(e) =>
            setFilterCrewId(
              e.target.value
            )
          }
          className="w-full border p-2 rounded"
        >
          <option value="all">
            Todas las cuadrillas
          </option>

          {crews.map((c) => (
            <option
              key={c.id}
              value={c.id}
            >
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) =>
            setType(e.target.value)
          }
          className="w-full border p-2 rounded"
        >
          <option value="entrada">
            Entrada
          </option>

          <option value="salida">
            Salida
          </option>

          <option value="asignar">
            Asignar
          </option>

          <option value="devolucion">
            Devolución
          </option>
        </select>

        <select
          value={productId}
          onChange={(e) =>
            setProductId(
              e.target.value
            )
          }
          className="w-full border p-2 rounded"
        >
          <option value="">
            Seleccionar producto
          </option>

          {products.map((p) => (
            <option
              key={p.id}
              value={p.id}
            >
              {p.code} - {p.name}
            </option>
          ))}
        </select>

        {(type === "asignar" ||
          type === "devolucion") && (
          <select
            value={crewId}
            onChange={(e) =>
              setCrewId(
                e.target.value
              )
            }
            className="w-full border p-2 rounded"
          >
            <option value="">
              Seleccionar cuadrilla
            </option>

            {crews.map((c) => (
              <option
                key={c.id}
                value={c.id}
              >
                {c.name}
              </option>
            ))}
          </select>
        )}

        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) =>
            setQuantity(
              Number(e.target.value)
            )
          }
          className="w-full border p-2 rounded"
        />

        <button
          onClick={handleSubmit}
          className="bg-primary text-white px-4 py-2 rounded w-full"
        >
          Registrar movimiento
        </button>

        <div className="mt-6 space-y-2">
          <h2 className="text-lg font-semibold">
            Historial
          </h2>

          {filteredMovements.map((mov) => (
            <div
              key={mov.id}
              className="border rounded p-3 text-sm flex justify-between"
            >
              <div>
                <div className="font-medium">
                  {mov.stock_products?.code}
                  {" - "}
                  {mov.stock_products?.name}
                </div>

                <div className="text-xs text-muted-foreground">
                  {mov.crews?.name ||
                    "Sin cuadrilla"}
                </div>

                <div className="text-xs font-mono text-primary">
                  {mov.ticket_number
                    ? `Ticket #${mov.ticket_number}`
                    : ""}

                  {mov.ticket_number &&
                    mov.work_order_code &&
                    " - "}

                  {mov.work_order_code || ""}
                </div>
              </div>

              <div className="text-right">
                <div>
                  {mov.type} ({mov.quantity})
                </div>

                <div className="text-xs text-muted-foreground">
                  {new Date(
                    mov.created_at
                  ).toLocaleString()}
                </div>
              </div>
            </div>
          ))}

          {filteredMovements.length === 0 && (
            <div className="text-sm text-muted-foreground text-center py-6">
              No hay movimientos.
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default StockMovements;