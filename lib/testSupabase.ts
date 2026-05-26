import { supabase } from "./supabase";

export async function testInsertCamara() {
  const { data, error } = await supabase.from("camaras").insert([
    {
      codigo: "TEST-OK",
      ubicacion: "PRUEBA SISTEMA",
      lat: -24.782,
      lng: -65.423,
      tipo: "FO",
      ip: "192.168.0.99",
      estado: "ACTIVA",
    },
  ]);

  if (error) {
    console.log("❌ ERROR:", error.message);
  } else {
    console.log("✅ GUARDADO EN SUPABASE");
  }
}
