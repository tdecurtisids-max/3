import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect
} from "react";

import {
  StockProduct,
  StockMovement,
  StockMovementType,
  StockCategory
} from "@/types/stock";

import { supabase } from "@/lib/supabase";

interface StockFilters {
  period: "dia" | "semana" | "mes" | "todo";
  crewId: string;
  productId: string;
  type: string;
}

interface StockState {
  products: StockProduct[];
  movements: StockMovement[];
  loading: boolean;

  filters: StockFilters;
  setFilters: (f: Partial<StockFilters>) => void;

  filteredMovements: StockMovement[];

  addProduct: (p: Omit<StockProduct, "id" | "createdAt">) => Promise<boolean>;
  updateProduct: (id: string, updates: any) => Promise<void>;

  getProduct: (id: string) => StockProduct | undefined;
  addMovement: (
    productId: string,
    type: StockMovementType,
    quantity: number,
    destination: string,
    user: string,
    otId?: string,
    crewId?: string,
    otCode?: string,
    ticketNumber?: string
  ) => Promise<boolean>;

  getProductMovements: (id: string) => StockMovement[];
  getAssignments: () => any[];

  fetchProducts: () => Promise<void>;
  fetchMovements: () => Promise<void>;
}

const StockContext = createContext<StockState | null>(null);

export const StockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const [products, setProducts] = useState<StockProduct[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFiltersState] = useState<StockFilters>({
    period: "todo",
    crewId: "",
    productId: "",
    type: "",
  });

  const setFilters = useCallback((f: Partial<StockFilters>) => {
    setFiltersState(prev => ({ ...prev, ...f }));
  }, []);

  // ======================
  // PRODUCTS
  // ======================
  const fetchProducts = useCallback(async () => {

    const { data } = await supabase
      .from("stock_products")
      .select("*")
      .order("created_at", { ascending: false });

    const mapped: StockProduct[] = (data ?? []).map((p: any) => ({
      id: p.id,
      code: p.code ?? "",
      name: p.name ?? "",
      category: (p.category ?? "otros") as StockCategory,
      controlType: p.control_type ?? "unidad",

      stockTotal: Number(p.stock ?? 0),
      stockAssigned: Number(p.stock_assigned ?? 0),

      stockMin: Number(p.stock_min ?? 0),
      description: p.description ?? "",
      createdAt: p.created_at ?? "",
    }));

    setProducts(mapped);
  }, []);

  // ======================
  // MOVEMENTS
  // ======================
  const fetchMovements = useCallback(async () => {

    const { data } = await supabase
      .from("stock_movements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);

    const mapped: StockMovement[] = (data ?? []).map((m: any) => ({
      id: m.id,
      productId: m.product_id,
      type: m.type,
      quantity: Number(m.quantity),
      destination: m.destination ?? "",
      user: m.usuario ?? "Sistema",
      date: m.created_at ?? "",
      otId: m.ot_id,
      workOrderCode: m.work_order_code,
      ticketNumber: m.ticket_number,
      crewId: m.crew_id,
    }));

    setMovements(mapped);
  }, []);

  // ======================
  // INIT
  // ======================
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchProducts(), fetchMovements()]);
      setLoading(false);
    };
    load();
  }, [fetchProducts, fetchMovements]);

  // ======================
  // ADD PRODUCT
  // ======================
  const addProduct = useCallback(async (product: any) => {

    const { error } = await supabase.from("stock_products").insert({
      name: product.name,
      code: product.code,
      category: product.category,
      control_type: product.controlType,
      stock: product.stockTotal ?? 0,
      stock_assigned: 0,
      stock_min: product.stockMin ?? 0,
      description: product.description ?? ""
    });

    if (error) return false;

    await fetchProducts();
    return true;

  }, [fetchProducts]);

  // ======================
  // UPDATE PRODUCT
  // ======================
  const updateProduct = useCallback(async (id: string, updates: any) => {

    await supabase
      .from("stock_products")
      .update({
        name: updates.name,
        category: updates.category,
        stock_min: updates.stockMin,
        description: updates.description
      })
      .eq("id", id);

    await fetchProducts();

  }, [fetchProducts]);

  // ======================
  // ADD MOVEMENT (FIXED LOGIC)
  // ======================
  const addMovement = useCallback(async (
    productId: string,
    type: StockMovementType,
    quantity: number,
    destination: string,
    user: string,
    otId?: string,
    crewId?: string,
    otCode?: string,
    ticketNumber?: string
  ) => {

    const product = products.find(p => p.id === productId);
    if (!product) return false;

    const qty = Math.abs(Number(quantity));
    if (!qty) return false;

    let newTotal = product.stockTotal;
    let newAssigned = product.stockAssigned;

    const available = newTotal - newAssigned;

    switch (type) {

      case "entrada":
        newTotal += qty;
        break;

      case "salida":
        if (qty > available) return false;
        newTotal -= qty;
        break;

      case "asignacion":
        if (!crewId || qty > available) return false;
        newAssigned += qty;
        break;

      case "devolucion":
        if (!crewId) return false;
        newAssigned = Math.max(0, newAssigned - qty);
        break;
    }

    await supabase.from("stock_movements").insert({
      product_id: productId,
      type,
      quantity: qty,
      destination,
      usuario: user,
      ot_id: otId ?? null,
      work_order_code: otCode ?? null,
      ticket_number: ticketNumber ?? null,
      crew_id: crewId ?? null
    });

    await supabase
      .from("stock_products")
      .update({
        stock: newTotal,
        stock_assigned: newAssigned
      })
      .eq("id", productId);

    await fetchProducts();
    await fetchMovements();

    return true;

  }, [products, fetchProducts, fetchMovements]);

  // ======================
  // HELPERS
  // ======================
  const getProduct = useCallback((id: string) =>
    products.find(p => p.id === id),
    [products]
  );

  const getProductMovements = useCallback((id: string) =>
    movements.filter(m => m.productId === id),
    [movements]
  );

  const getAssignments = useCallback(() =>
    movements.filter(m => m.type === "asignacion"),
    [movements]
  );

  const filteredMovements = movements.filter(m => {
    if (filters.productId && m.productId !== filters.productId) return false;
    if (filters.crewId && m.crewId !== filters.crewId) return false;
    if (filters.type && m.type !== filters.type) return false;
    return true;
  });

  return (
    <StockContext.Provider value={{
      products,
      movements,
      loading,
      filters,
      setFilters,
      filteredMovements,
      addProduct,
      updateProduct,
      getProduct,
      addMovement,
      getProductMovements,
      getAssignments,
      fetchProducts,
      fetchMovements
    }}>
      {children}
    </StockContext.Provider>
  );
};

export const useStock = () => {
  const ctx = useContext(StockContext);
  if (!ctx) throw new Error("useStock must be inside provider");
  return ctx;
};