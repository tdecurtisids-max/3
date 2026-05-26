import { Link2 } from 'lucide-react';
import { Section, Label, TextInput } from './WorkOrderShared';
import { OTLinkInstalled, OTLinkRemoved } from '@/types';

interface Props {
  linkInstalled: OTLinkInstalled;
  setLinkInstalled: (
    v: OTLinkInstalled | ((p: OTLinkInstalled) => OTLinkInstalled)
  ) => void;
  linkRemoved: OTLinkRemoved;
  setLinkRemoved: (
    v: OTLinkRemoved | ((p: OTLinkRemoved) => OTLinkRemoved)
  ) => void;
}

export const WOLinkSection = ({
  linkInstalled,
  setLinkInstalled,
  linkRemoved,
  setLinkRemoved,
}: Props) => {

  return (
    <Section icon={Link2} title="5. Datos de Enlace">

      {/* INFO */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-2.5 mb-2">
        <p className="text-[10px] font-mono text-primary">
          ⚡ Datos pre-cargados desde la cámara
        </p>
      </div>

      {/* ===================== */}
      {/* 🔗 INSTALADO */}
      {/* ===================== */}
      <p className="text-xs font-mono text-muted-foreground uppercase">
        Instalado
      </p>

      <div className="grid grid-cols-2 gap-3">

        <div>
          <Label>IP</Label>
          <TextInput
            value={linkInstalled.ip || ''}
            onChange={(v: string) =>
              setLinkInstalled((p) => ({ ...p, ip: v }))
            }
          />
        </div>

        <div>
          <Label>Modelo</Label>
          <TextInput
            value={linkInstalled.modelo || ''}
            onChange={(v: string) =>
              setLinkInstalled((p) => ({ ...p, modelo: v }))
            }
          />
        </div>

        <div>
          <Label>MAC</Label>
          <TextInput
            value={linkInstalled.mac || ''}
            onChange={(v: string) =>
              setLinkInstalled((p) => ({ ...p, mac: v }))
            }
          />
        </div>

        <div>
          <Label>Panel</Label>
          <TextInput
            value={linkInstalled.panel || ''}
            onChange={(v: string) =>
              setLinkInstalled((p) => ({ ...p, panel: v }))
            }
          />
        </div>

      </div>

      {/* ===================== */}
      {/* 🔗 RETIRADO */}
      {/* ===================== */}
      <div className="border-t border-border pt-4">

        <p className="text-xs font-mono text-muted-foreground uppercase mb-3">
          Retirado
        </p>

        <div>
          <Label>Modelo</Label>
          <TextInput
            value={linkRemoved.modelo || ''}
            onChange={(v: string) =>
              setLinkRemoved((p) => ({ ...p, modelo: v }))
            }
          />
        </div>

      </div>

    </Section>
  );
};