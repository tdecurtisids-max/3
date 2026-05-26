import { Link2 } from 'lucide-react';
import { Section, Label, TextInput } from './OTMantenimiento';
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

export const OTLinkSection = ({
  linkInstalled,
  setLinkInstalled,
  linkRemoved,
  setLinkRemoved,
}: Props) => {

  return (
    <Section icon={Link2} title="Enlace / RF">

      {/* INFO */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-2.5 mb-3">
        <p className="text-[10px] font-mono text-primary">
          Datos de enlace instalados o modificados en campo
        </p>
      </div>

      {/* ===================== */}
      {/* 🔗 INSTALADO */}
      {/* ===================== */}

      <p className="text-xs font-mono text-muted-foreground uppercase mb-2">
        Instalado
      </p>

      <div className="grid grid-cols-2 gap-3">

        <div>
          <Label>IP</Label>
          <TextInput
            value={linkInstalled.ip || ''}
            onChange={(v: string) =>
              setLinkInstalled(p => ({ ...p, ip: v }))
            }
          />
        </div>

        <div>
          <Label>Modelo</Label>
          <TextInput
            value={linkInstalled.modelo || ''}
            onChange={(v: string) =>
              setLinkInstalled(p => ({ ...p, modelo: v }))
            }
          />
        </div>

        <div>
          <Label>MAC</Label>
          <TextInput
            value={linkInstalled.mac || ''}
            onChange={(v: string) =>
              setLinkInstalled(p => ({ ...p, mac: v }))
            }
          />
        </div>

        <div>
          <Label>Panel</Label>
          <TextInput
            value={linkInstalled.panel || ''}
            onChange={(v: string) =>
              setLinkInstalled(p => ({ ...p, panel: v }))
            }
          />
        </div>

      </div>

      {/* ===================== */}
      {/* 🔗 RETIRADO */}
      {/* ===================== */}

      <div className="border-t border-border mt-4 pt-4">

        <p className="text-xs font-mono text-muted-foreground uppercase mb-2">
          Retirado
        </p>

        <div className="grid grid-cols-2 gap-3">

          <div>
            <Label>Modelo</Label>
            <TextInput
              value={linkRemoved.modelo || ''}
              onChange={(v: string) =>
                setLinkRemoved(p => ({ ...p, modelo: v }))
              }
            />
          </div>

          <div>
            <Label>MAC</Label>
            <TextInput
              value={linkRemoved.mac || ''}
              onChange={(v: string) =>
                setLinkRemoved(p => ({ ...p, mac: v }))
              }
            />
          </div>

        </div>

      </div>

    </Section>
  );
};