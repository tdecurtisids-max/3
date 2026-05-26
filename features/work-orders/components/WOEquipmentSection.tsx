import { Camera } from 'lucide-react';
import { Section, Label, TextInput } from './WorkOrderShared';
import { OTEquipmentInstalled, OTEquipmentRemoved } from '@/types';
import { Camera as CameraType } from '@/types';

interface Props {
  cam?: CameraType;
  eqInstalled: OTEquipmentInstalled;
  setEqInstalled: (
    v: OTEquipmentInstalled | ((p: OTEquipmentInstalled) => OTEquipmentInstalled)
  ) => void;
  eqRemoved: OTEquipmentRemoved;
  setEqRemoved: (
    v: OTEquipmentRemoved | ((p: OTEquipmentRemoved) => OTEquipmentRemoved)
  ) => void;
}

export const WOEquipmentSection = ({
  cam,
  eqInstalled,
  setEqInstalled,
  eqRemoved,
  setEqRemoved,
}: Props) => {

  return (
    <Section icon={Camera} title="4. Datos de Equipo — Cámara">

      {/* INFO PRE-CARGADA */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-2.5 mb-2">
        <p className="text-[10px] font-mono text-primary">
          ⚡ Datos pre-cargados desde la cámara {cam?.url || cam?.codigo || '—'}
        </p>
      </div>

      {/* ===================== */}
      {/* 📷 INSTALADO */}
      {/* ===================== */}
      <p className="text-xs font-mono text-muted-foreground uppercase">
        Instalado
      </p>

      <div className="grid grid-cols-2 gap-3">

        {/* TIPO */}
        <div>
          <Label>Tipo</Label>
          <select
            value={eqInstalled.tipo || ''}
            onChange={(e) =>
              setEqInstalled((p) => ({
                ...p,
                tipo: e.target.value as any,
              }))
            }
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">—</option>
            <option value="Fija">Fija</option>
            <option value="PTZ">PTZ</option>
          </select>
        </div>

        {/* IP */}
        <div>
          <Label>Dirección IP</Label>
          <TextInput
            value={eqInstalled.ip || ''}
            onChange={(v: string) =>
              setEqInstalled((p) => ({ ...p, ip: v }))
            }
            placeholder="IP"
          />
        </div>

        {/* TECNOLOGIA */}
        <div>
          <Label>Tecnología</Label>
          <TextInput
            value={eqInstalled.tecnologia || ''}
            onChange={(v: string) =>
              setEqInstalled((p) => ({ ...p, tecnologia: v }))
            }
          />
        </div>

        {/* MODELO */}
        <div>
          <Label>Modelo</Label>
          <TextInput
            value={eqInstalled.modelo || ''}
            onChange={(v: string) =>
              setEqInstalled((p) => ({ ...p, modelo: v }))
            }
          />
        </div>

        {/* SERIE */}
        <div>
          <Label>Nº Serie</Label>
          <TextInput
            value={eqInstalled.numeroSerie || ''}
            onChange={(v: string) =>
              setEqInstalled((p) => ({ ...p, numeroSerie: v }))
            }
          />
        </div>

        {/* INFRARROJO */}
        <label className="flex items-center gap-2 cursor-pointer self-end pb-2">
          <input
            type="checkbox"
            checked={!!eqInstalled.infrarrojo}
            onChange={(e) =>
              setEqInstalled((p) => ({
                ...p,
                infrarrojo: e.target.checked,
              }))
            }
            className="rounded border-border"
          />
          <span className="text-sm text-foreground">
            Infrarrojo {eqInstalled.infrarrojo ? '✔' : '✘'}
          </span>
        </label>

      </div>

      {/* ===================== */}
      {/* 📷 RETIRADO */}
      {/* ===================== */}
      <div className="border-t border-border pt-4">
        <p className="text-xs font-mono text-muted-foreground uppercase mb-3">
          Retirado (si aplica)
        </p>

        <div className="grid grid-cols-2 gap-3">

          <div>
            <Label>Tipo</Label>
            <TextInput
              value={eqRemoved.tipo || ''}
              onChange={(v: string) =>
                setEqRemoved((p) => ({ ...p, tipo: v }))
              }
            />
          </div>

          <div>
            <Label>Tecnología</Label>
            <TextInput
              value={eqRemoved.tecnologia || ''}
              onChange={(v: string) =>
                setEqRemoved((p) => ({ ...p, tecnologia: v }))
              }
            />
          </div>

          <div>
            <Label>MAC</Label>
            <TextInput
              value={eqRemoved.mac || ''}
              onChange={(v: string) =>
                setEqRemoved((p) => ({ ...p, mac: v }))
              }
            />
          </div>

          <div>
            <Label>Nº Serie</Label>
            <TextInput
              value={eqRemoved.numeroSerie || ''}
              onChange={(v: string) =>
                setEqRemoved((p) => ({ ...p, numeroSerie: v }))
              }
            />
          </div>

        </div>
      </div>
    </Section>
  );
};