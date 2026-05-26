import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

import { CrewHeader } from '@/components/crew/CrewHeader';
import { CrewInfoCards } from '@/components/crew/CrewInfoCards';
import { CrewMembersSection } from '@/components/crew/CrewMembersSection';
import { CrewMemberHistory, CrewVehicleHistory } from '@/components/crew/CrewHistorySections';
import CrewTicketList from '@/components/crew/CrewTicketList';
const CrewDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { getCrew, getCrewTickets, vehicles, assignVehicleToCrew, addCrewMember, updateCrewMember, removeCrewMember, getCrewVehicleHistory } = useApp();
  const navigate = useNavigate();

  const crew = getCrew(id || '');
  const allTickets = getCrewTickets(id || '');

  const [showMemberHistory, setShowMemberHistory] = useState(false);
  const [showVehicleHistory, setShowVehicleHistory] = useState(false);
  const [showVehicleChange, setShowVehicleChange] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('');

  const activeVehicles = vehicles.filter(v => v.estado === 'activo');
  const vehicleHistory = crew ? getCrewVehicleHistory(crew.id) : [];

  const handleVehicleChange = async () => {
    if (!selectedVehicle || !crew) return;
    await assignVehicleToCrew(crew.id, selectedVehicle);
    setShowVehicleChange(false);
    setSelectedVehicle('');
    toast.success('Vehículo asignado correctamente.');
  };

  if (!crew) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground">Cuadrilla no encontrada</p>
          <button onClick={() => navigate('/cuadrillas')} className="mt-3 text-sm text-primary hover:underline">Volver</button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button onClick={() => navigate('/cuadrillas')} className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Cuadrillas
        </button>

        <CrewHeader crew={crew} />

        <CrewInfoCards
          crew={crew} allTickets={allTickets} activeVehicles={activeVehicles}
          vehicleHistory={vehicleHistory}
          showVehicleChange={showVehicleChange} setShowVehicleChange={setShowVehicleChange}
          showVehicleHistory={showVehicleHistory} setShowVehicleHistory={setShowVehicleHistory}
          selectedVehicle={selectedVehicle} setSelectedVehicle={setSelectedVehicle}
          handleVehicleChange={handleVehicleChange}
        />

        <CrewMembersSection
          crew={crew}
          addCrewMember={addCrewMember}
          updateCrewMember={updateCrewMember}
          removeCrewMember={removeCrewMember}
          showMemberHistory={showMemberHistory}
          setShowMemberHistory={setShowMemberHistory}
        />

        <CrewMemberHistory crew={crew} show={showMemberHistory} />
        <CrewVehicleHistory vehicleHistory={vehicleHistory} show={showVehicleHistory} />

        <CrewTicketList crewId={crew.id} tickets={allTickets} />
      </motion.div>
    </Layout>
  );
};

export default CrewDetail;
