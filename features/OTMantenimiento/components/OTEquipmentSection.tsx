import { Camera } from 'lucide-react';
import { Section } from './OTMantenimiento';
import { OTEquipmentInstalled, OTEquipmentRemoved } from '@/types';

interface Props {
  eqInstalled: OTEquipmentInstalled;
  setEqInstalled: any;
  eqRemoved: OTEquipmentRemoved;
  setEqRemoved: any;
  cam?: any;
}

export const OTEquipmentSection = ({
  eqInstalled,
  setEqInstalled,
  eqRemoved,
  setEqRemoved,
  cam,
}: Props) => {

  return (
    <Section icon={Camera} title="4. Equipos">

      <div className="text-xs text-primary mb-2">
        Cámara: {cam?.codigo || '—'}
      </div>

      <input
        placeholder="IP"
        value={eqInstalled.ip || ''}
        onChange={e =>
          setEqInstalled((p: any) => ({ ...p, ip: e.target.value }))
        }
      />

      <input
        placeholder="Modelo"
        value={eqInstalled.modelo || ''}
        onChange={e =>
          setEqInstalled((p: any) => ({ ...p, modelo: e.target.value }))
        }
      />

    </Section>
  );
};