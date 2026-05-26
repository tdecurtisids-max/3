import { Package } from "lucide-react";
import { Section } from "./WorkOrderMAN";
import { OTMaterials, OT_MATERIAL_ITEMS } from "@/types";
import { toast } from "sonner";

interface Props {
  materials: OTMaterials;
  setMaterials: (
    v: OTMaterials | ((p: OTMaterials) => OTMaterials)
  ) => void;

  crewInventory?: any[];
}

const MATERIAL_PRODUCT_MAP: Record<string, string> = {
  "Cable UTP cámara": "Cable UTP cámara",
  "Ficha RJ45": "Ficha RJ45",
  "Precintos": "Precintos",
  "Fuente 12v": "Fuente 12v",
  "Fuente 24v": "Fuente 24v",
  "POE 48v": "POE 48v",
  "Fleje": "Fleje",
  "Hebilla": "Hebilla",
  "Brackets": "Brackets",
  "Zapatilla": "Zapatilla",
  "Térmica": "Térmica",
  "SINTENAX": "SINTENAX",
  "Equipo RF": "Equipo RF",
  "Cable UTP RF": "Cable UTP RF",
  "POE RF": "POE RF",
};

export const WOMaterialsSection = ({
  materials,
  setMaterials,
  crewInventory = [],
}: Props) => {

  // normalizador (evita duplicarlo en cada render)
  const normalize = (str: string = "") =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  return (
    <Section icon={Package} title="Materiales Utilizados (OT Mantenimiento)">

      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2.5 mb-2">
        <p className="text-[10px] font-mono text-emerald-400">
          ⚡ Consumo directo de stock de cuadrilla
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">

        {OT_MATERIAL_ITEMS.map((mat) => {

          const realProductName = MATERIAL_PRODUCT_MAP[mat];

          const crewItem = crewInventory.find((item: any) => {
            return normalize(item?.name) === normalize(realProductName);
          });

          const available = crewItem?.quantity ?? 0;

          return (
            <div key={mat} className="flex items-center gap-2">

              <input
                type="number"
                min={0}
                max={available}
                value={materials[mat] === 0 ? "" : materials[mat]}
                onChange={(e) => {
                  const val = e.target.value;

                  if (val === "") {
                    setMaterials((prev) => ({
                      ...prev,
                      [mat]: 0,
                    }));
                    return;
                  }

                  const num = Math.max(0, Number(val));

                  if (num > available) {
                    toast.error(
                      `Solo hay ${available} disponibles en cuadrilla`
                    );
                    return;
                  }

                  setMaterials((prev) => ({
                    ...prev,
                    [mat]: num,
                  }));
                }}
                className="w-16 rounded-lg border border-border bg-input px-2 py-1.5 text-sm text-foreground text-center focus:border-primary focus:outline-none"
              />

              <div className="flex-1 min-w-0">
                <span className="text-sm text-foreground block truncate">
                  {mat}
                </span>

                <span className="text-[10px] text-muted-foreground font-mono">
                  Disp: {available}
                </span>
              </div>

            </div>
          );
        })}

      </div>
    </Section>
  );
};