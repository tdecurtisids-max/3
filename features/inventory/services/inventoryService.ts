import { supabase } from "@/lib/supabase";

export const addMovement = async (
  productId: string,
  type: "entrada" | "salida" | "asignacion" | "devolucion",
  quantity: number,
  destination: string,
  user: string,
  otId?: string,
  crewId?: string,
  otCode?: string
): Promise<boolean> => {

  try {

    const qty = Math.abs(Number(quantity));

    if (!qty || qty <= 0) {
      return false;
    }

    // ======================
    // PRODUCTO
    // ======================

    const {
      data: product,
      error: prodError
    } = await supabase
      .from("stock_products")
      .select("*")
      .eq("id", productId)
      .single();

    if (prodError || !product) {

      console.error("Producto no encontrado");

      return false;

    }

    let newStock = product.stock;
    let newAssigned = product.stock_assigned || 0;

    // ======================
    // ENTRADA
    // ======================

    if (type === "entrada") {

      newStock += qty;

    }

    // ======================
    // SALIDA
    // ======================

    if (type === "salida") {

      if (product.stock < qty) {

        console.error("Stock insuficiente");

        return false;

      }

      newStock -= qty;

    }

    // ======================
    // ASIGNACION
    // ======================

    if (type === "asignacion") {

      if (!crewId) {

        console.error("Crew requerida");

        return false;

      }

      const available =
        product.stock - newAssigned;

      if (available < qty) {

        console.error("No hay stock disponible");

        return false;

      }

      newAssigned += qty;

      // CREW STOCK
      const {
        data: crewStock
      } = await supabase
        .from("crew_stock")
        .select("*")
        .eq("crew_id", crewId)
        .eq("product_id", productId)
        .maybeSingle();

      if (crewStock) {

        await supabase
          .from("crew_stock")
          .update({
            quantity:
              (crewStock.quantity || 0) + qty
          })
          .eq("id", crewStock.id);

      } else {

        await supabase
          .from("crew_stock")
          .insert({
            crew_id: crewId,
            product_id: productId,
            quantity: qty
          });

      }

    }

    // ======================
    // DEVOLUCION
    // ======================

    if (type === "devolucion") {

      if (!crewId) {

        console.error("Crew requerida");

        return false;

      }

      const {
        data: crewStock
      } = await supabase
        .from("crew_stock")
        .select("*")
        .eq("crew_id", crewId)
        .eq("product_id", productId)
        .maybeSingle();

      if (!crewStock) {

        console.error("La cuadrilla no tiene stock");

        return false;

      }

      if (crewStock.quantity < qty) {

        console.error("Cantidad insuficiente en cuadrilla");

        return false;

      }

      newAssigned = Math.max(
        0,
        newAssigned - qty
      );

      await supabase
        .from("crew_stock")
        .update({
          quantity:
            crewStock.quantity - qty
        })
        .eq("id", crewStock.id);

    }

    // ======================
    // INSERT MOVIMIENTO
    // ======================

    const {
      error: movError
    } = await supabase
      .from("stock_movements")
      .insert({
        product_id: productId,
        type,
        quantity: qty,
        destination,
        usuario: user,
        ot_id: otId ?? null,
        work_order_code: otCode ?? null,
        crew_id: crewId ?? null
      });

    if (movError) {

      console.error(
        "Error movimiento:",
        movError.message
      );

      return false;

    }

    // ======================
    // UPDATE PRODUCT
    // ======================

    const {
      error: updateError
    } = await supabase
      .from("stock_products")
      .update({
        stock: newStock,
        stock_assigned: newAssigned
      })
      .eq("id", productId);

    if (updateError) {

      console.error(
        "Error stock:",
        updateError.message
      );

      return false;

    }

    return true;

  } catch (err) {

    console.error(
      "addMovement crash:",
      err
    );

    return false;

  }

};