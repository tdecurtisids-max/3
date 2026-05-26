import { supabase } from "@/lib/supabase";

export const closeTicket = async ({
  ticketId,
  tasks,
  materials,
  user,
  cameraId,
  notes,
  crewId
}: {
  ticketId: string;
  tasks: string[];
  materials: any[];
  user: string;
  cameraId?: string;
  notes?: string;
  crewId?: string;
}) => {

  const now = new Date().toISOString();

  try {

    if (!crewId) {
      throw new Error(
        "El ticket no tiene cuadrilla asignada"
      );
    }

    // ===============================
    // TRAER TICKET COMPLETO
    // ===============================
    const {
      data: ticketData,
      error
    } = await supabase
      .from("tickets")
      .select(`
        id,
        numero,
        code,

        status,

        assigned_date,
        assigned_crew,

        priority,
        work_type,

        problem_type,
        problem_description,

        created_at,

        cameras (
          id,
          codigo,
          modelo,
          domicilio,
          ip,
          latitud,
          longitud
        )
      `)
      .eq("id", ticketId)
      .single();

    if (error) throw error;

    // ===============================
    // NORMALIZAR TICKET
    // ===============================
    const normalizedTicket = {

      id: ticketData.id,

      numero: ticketData.numero,

      code: ticketData.code,

      status: "en_revision",

      assignedDate:
        ticketData.assigned_date,

      assignedCrew:
        ticketData.assigned_crew,

      priority:
        ticketData.priority,

      workType:
        ticketData.work_type,

      problemType:
        ticketData.problem_type,

      problemDescription:
        ticketData.problem_description,

      createdAt:
        ticketData.created_at,

      camera: ticketData.cameras
        ? {
            id: ticketData.cameras.id,

            codigo:
              ticketData.cameras.codigo,

            modelo:
              ticketData.cameras.modelo,

            domicilio:
              ticketData.cameras.domicilio,

            ip:
              ticketData.cameras.ip,

            latitud:
              ticketData.cameras.latitud,

            longitud:
              ticketData.cameras.longitud
          }
        : null
    };

    // ===============================
    // 1. GUARDAR CIERRE
    // ===============================
    const {
      error: closureError
    } = await supabase
      .from("ticket_closures")
      .insert({

        ticket_id: ticketId,

        user_name: user,

        notes:
          notes ||
          tasks.join(", ") ||
          "Sin detalle"
      });

    if (closureError) {
      throw closureError;
    }

    // ===============================
    // 2. TAREAS
    // ===============================
    if (tasks?.length) {

      const {
        error: tasksError
      } = await supabase
        .from("ticket_tasks_done")
        .insert(

          tasks.map(t => ({
            ticket_id: ticketId,
            task_name: t
          }))

        );

      if (tasksError) {
        throw tasksError;
      }
    }

    // ===============================
    // 3. MATERIALES + STOCK
    // ===============================
    if (materials?.length) {

      const materialsInsert = materials
        .filter(
          m =>
            (
              m.productId ||
              m.product_id
            ) &&
            Number(m.quantity) > 0
        )
        .map(m => ({

          ticket_id: ticketId,

          product_id:
            m.productId ||
            m.product_id,

          quantity:
            Number(m.quantity)

        }));

      // ===============================
      // INSERTAR MATERIALES
      // ===============================
      if (materialsInsert.length) {

        const {
          error: materialsError
        } = await supabase
          .from("ticket_materials_used")
          .insert(materialsInsert);

        if (materialsError) {
          throw materialsError;
        }
      }

      // ===============================
      // DESCONTAR STOCK
      // ===============================
      for (const m of materialsInsert) {

        // STOCK CUADRILLA
        const {
          data: crewStock,
          error: stockError
        } = await supabase
          .from("crew_stock")
          .select(`
            id,
            quantity
          `)
          .eq("crew_id", crewId)
          .eq("product_id", m.product_id)
          .maybeSingle();

        if (stockError) {
          throw stockError;
        }

        if (!crewStock) continue;

        const newQty =
          Number(crewStock.quantity) -
          Number(m.quantity);

        if (newQty < 0) {
          throw new Error(
            "Stock insuficiente en cuadrilla"
          );
        }

        // UPDATE STOCK CUADRILLA
        const {
          error: updateCrewStockError
        } = await supabase
          .from("crew_stock")
          .update({
            quantity: newQty
          })
          .eq("id", crewStock.id);

        if (updateCrewStockError) {
          throw updateCrewStockError;
        }

        // ===============================
        // STOCK GLOBAL
        // ===============================
        const {
          data: prod,
          error: prodError
        } = await supabase
          .from("stock_products")
          .select(`
            stock_assigned
          `)
          .eq("id", m.product_id)
          .single();

        if (prodError) {
          throw prodError;
        }

        if (prod) {

          const {
            error: updateGlobalError
          } = await supabase
            .from("stock_products")
            .update({

              stock_assigned: Math.max(
                0,
                Number(prod.stock_assigned || 0) -
                Number(m.quantity)
              )

            })
            .eq("id", m.product_id);

          if (updateGlobalError) {
            throw updateGlobalError;
          }
        }

        // ===============================
        // MOVIMIENTO STOCK
        // ===============================
        const {
          error: movementError
        } = await supabase
          .from("stock_movements")
          .insert({

            product_id: m.product_id,

            quantity: m.quantity,

            type: "salida",

            crew_id: crewId,

            usuario: user,

            ticket_number:
              normalizedTicket?.numero ?? null,

            work_order_code:
              normalizedTicket?.code ?? null,

            destination:
              `Ticket #${
                normalizedTicket?.numero || ""
              }`

          });

        if (movementError) {
          throw movementError;
        }
      }
    }

    // ===============================
    // 4. CAMBIAR STATUS
    // ===============================
    const {
      error: ticketUpdateError
    } = await supabase
      .from("tickets")
      .update({

        status: "en_revision",

        fecha_cierre: now

      })
      .eq("id", ticketId);

    if (ticketUpdateError) {
      throw ticketUpdateError;
    }

    // ===============================
    // 5. ACTUALIZAR CAMARA
    // ===============================
    if (cameraId) {

      const {
        error: cameraError
      } = await supabase
        .from("cameras")
        .update({

          fecha_ultimo_mantenimiento:
            now

        })
        .eq("id", cameraId);

      if (cameraError) {
        throw cameraError;
      }
    }

    // ===============================
    // DEBUG
    // ===============================
    console.log(
      "✅ Ticket normalizado:",
      normalizedTicket
    );

    return true;

  } catch (err) {

    console.error(
      "❌ ERROR CLOSE TICKET:",
      err
    );

    return false;
  }
};