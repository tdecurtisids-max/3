import { motion } from 'framer-motion';
import { Crew } from '@/types';
import { VehicleAssignmentDB } from '@/context/AppContext';

interface MemberHistoryProps {
  crew: Crew;
  show: boolean;
}

export const CrewMemberHistory = ({ crew, show }: MemberHistoryProps) => {
  if (!show || crew.memberHistory.length === 0) return null;

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h3 className="text-xs font-mono text-muted-foreground uppercase">Historial de Miembros</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Fecha</th>
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Acción</th>
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Miembro</th>
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Cambiado por</th>
            </tr>
          </thead>
          <tbody>
            {[...crew.memberHistory].reverse().map((record, i) => (
              <tr key={i} className="border-b border-border last:border-0">
                <td className="px-4 py-2 text-xs text-muted-foreground">{new Date(record.date).toLocaleDateString('es-AR')}</td>
                <td className="px-4 py-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${record.action === 'agregado' ? 'bg-emerald-500/10 text-emerald-400' : record.action === 'quitado' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}`}>
                    {record.action.charAt(0).toUpperCase() + record.action.slice(1)}
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-foreground">{record.memberName}</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">{record.changedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

interface VehicleHistoryProps {
  vehicleHistory: VehicleAssignmentDB[];
  show: boolean;
}

export const CrewVehicleHistory = ({ vehicleHistory, show }: VehicleHistoryProps) => {
  if (!show) return null;

  if (vehicleHistory.length === 0) {
    return <p className="mb-6 text-sm text-muted-foreground">Sin historial de vehículos registrado.</p>;
  }

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h3 className="text-xs font-mono text-muted-foreground uppercase">Historial de Vehículos</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Vehículo</th>
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Asignado</th>
              <th className="px-4 py-2 text-left text-xs font-mono text-muted-foreground">Desasignado</th>
            </tr>
          </thead>
          <tbody>
            {vehicleHistory.map((record) => {
              const veh = record.vehicles;
              const vehicleName = veh ? `${veh.marca} ${veh.modelo} (${veh.patente})` : record.vehicle_id;
              return (
                <tr key={record.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 text-xs text-foreground">{vehicleName}</td>
                  <td className="px-4 py-2 text-xs text-muted-foreground">{new Date(record.assigned_at).toLocaleString('es-AR')}</td>
                  <td className="px-4 py-2 text-xs text-muted-foreground">{record.unassigned_at ? new Date(record.unassigned_at).toLocaleString('es-AR') : <span className="text-emerald-500 font-medium">Activo</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};
