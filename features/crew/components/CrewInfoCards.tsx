import { Link } from 'react-router-dom';
import { Truck, Package, Camera, ArrowRight, Car, History } from 'lucide-react';
import { Crew, Ticket, Vehicle } from '@/types';
import { VehicleAssignmentDB } from '@/context/AppContext';

interface Props {
  crew: Crew;
  allTickets: Ticket[];
  activeVehicles: Vehicle[];
  vehicleHistory: VehicleAssignmentDB[];
  showVehicleChange: boolean;
  setShowVehicleChange: (v: boolean) => void;
  showVehicleHistory: boolean;
  setShowVehicleHistory: (v: boolean) => void;
  selectedVehicle: string;
  setSelectedVehicle: (v: string) => void;
  handleVehicleChange: () => void;
}

export const CrewInfoCards = ({
  crew,
  allTickets,
  activeVehicles,
  vehicleHistory,
  showVehicleChange,
  setShowVehicleChange,
  showVehicleHistory,
  setShowVehicleHistory,
  selectedVehicle,
  setSelectedVehicle,
  handleVehicleChange,
}: Props) => {

  // vehículo actual de la cuadrilla
  const vehicle = crew.currentVehicleId
    ? activeVehicles.find(v => v.id === crew.currentVehicleId)
    : null;

  // vehículos disponibles (no asignados actualmente)
  const availableVehicles = activeVehicles.filter(v =>
    !vehicleHistory.some(
      h => h.vehicle_id === v.id && !h.unassigned_at
    ) || v.id === crew.currentVehicleId
  );

  // cálculo seguro del stock
  const totalStock = crew.stock.reduce((s, i) => s + Math.max(i.quantity, 0), 0);

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-6">

      {/* VEHICULO */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-3">

          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-primary" />
            <h2 className="text-xs font-mono text-muted-foreground uppercase">
              Vehículo hoy
            </h2>
          </div>

          <button
            onClick={() => setShowVehicleHistory(!showVehicleHistory)}
            className="text-[10px] text-primary hover:underline flex items-center gap-1"
          >
            <History className="h-3 w-3" />
            Historial
          </button>

        </div>

        <p className="text-sm text-foreground mb-2">
          {vehicle
            ? `${vehicle.marca} ${vehicle.modelo} (${vehicle.patente})`
            : 'Sin vehículo asignado'}
        </p>

        <button
          onClick={() => setShowVehicleChange(!showVehicleChange)}
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          <Car className="h-3 w-3" />
          Cambiar vehículo
        </button>

        {showVehicleChange && (
          <div className="mt-3 space-y-2">

            <select
              value={selectedVehicle}
              onChange={e => setSelectedVehicle(e.target.value)}
              className="w-full rounded-lg border border-border bg-input px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            >

              <option value="">Seleccionar vehículo...</option>

              {availableVehicles.map(v => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} — {v.patente}
                </option>
              ))}

            </select>

            <div className="flex gap-2">

              <button
                onClick={handleVehicleChange}
                disabled={!selectedVehicle}
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                Asignar
              </button>

              <button
                onClick={() => {
                  setShowVehicleChange(false);
                  setSelectedVehicle('');
                }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Cancelar
              </button>

            </div>

          </div>
        )}

      </div>

      {/* STOCK */}
      <Link
        to={`/cuadrillas/${crew.id}/stock`}
        className="rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 group"
      >

        <div className="flex items-center gap-2 mb-3">
          <Package className="h-4 w-4 text-primary" />
          <h2 className="text-xs font-mono text-muted-foreground uppercase">
            Stock
          </h2>

          <ArrowRight className="ml-auto h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <p className="text-2xl font-semibold text-foreground">
          {totalStock > 0
            ? `Tiene stock (${totalStock})`
            : 'Sin stock'}
        </p>

        <p className="text-xs text-muted-foreground">
          {crew.stock.length} tipos de material
        </p>

      </Link>

      {/* TICKETS */}
      <div className="rounded-xl border border-border bg-card p-4">

        <div className="flex items-center gap-2 mb-3">
          <Camera className="h-4 w-4 text-primary" />
          <h2 className="text-xs font-mono text-muted-foreground uppercase">
            Tickets
          </h2>
        </div>

        <p className="text-2xl font-semibold text-foreground">
          {allTickets.length}
        </p>

        <p className="text-xs text-muted-foreground">
          {allTickets.filter(
            t => t.status !== 'cerrado'
          ).length} activos
        </p>

      </div>

    </div>
  );
};