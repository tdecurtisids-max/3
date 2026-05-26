import { FileText } from 'lucide-react';
import { Section, AutoField } from './WorkOrderShared';
import { Camera } from '@/types';

interface Props {
  ticket: { numero?: string; id: string };
  crew: { name: string };
  cam?: Camera;
}

export const WOHeaderSection = ({ ticket, crew, cam }: Props) => (
  <Section icon={FileText} title="1. Encabezado">
    <div className="grid grid-cols-2 gap-3">
      <AutoField label="Proyecto" value="500 CÁMARAS" />
      <AutoField label="Empresa" value="Nubicom S.R.L." />
      <AutoField label="Nº Ticket" value={ticket.numero || ticket.id.slice(0, 8)} />
      <AutoField label="Fecha" value={new Date().toLocaleDateString('es-AR')} />
      <AutoField label="Cuadrilla" value={crew.name} />
      <AutoField label="Cámara" value={cam?.url || cam?.codigo || '—'} />
    </div>
    <div className="rounded-lg border border-border bg-muted/50 p-3 space-y-1">
      <p className="text-xs font-mono text-muted-foreground">
        <span className="text-foreground font-medium">DIRECCIÓN:</span> {cam?.domicilio || '—'}
      </p>
      <p className="text-xs font-mono text-muted-foreground">
        <span className="text-foreground font-medium">GPS:</span> {cam?.latitud}, {cam?.longitud}
      </p>
      <p className="text-xs font-mono text-muted-foreground">
        <span className="text-foreground font-medium">ESTADO:</span> {cam?.estado || '—'}
      </p>
    </div>
  </Section>
);
