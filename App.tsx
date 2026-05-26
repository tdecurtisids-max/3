import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import { StockProvider } from "@/context/StockContext";

import Index from "./pages/Index";
import CreateTicket from "@/features/tickets/pages/CreateTicket";
import TicketDetail from "@/features/tickets/pages/TicketDetail";
import Cameras from "@/features/cameras/pages/Cameras";
import CameraDetail from "@/features/cameras/pages/CameraDetail";
import CameraForm from "@/features/cameras/pages/CameraForm";
import MapPage from "./pages/MapPage";
import ExcelImport from "./pages/ExcelImport";
import CrewList from "@/features/crew/pages/CrewList";
import CrewDetail from "@/features/crew/pages/CrewDetail";
import CrewTicketDetail from "@/features/crew/pages/CrewTicketDetail";
import CrewStock from "@/features/crew/pages/CrewStock";
import CrewEditForm from "@/features/crew/pages/CrewEditForm";
import StockMovements from "@/features/inventory/pages/StockMovements";
import CrewCreateForm from "@/features/crew/pages/CrewCreateForm";
import VehicleList from "./pages/VehicleList";
import WorkOrderForm from "@/features/work-orders/pages/WorkOrderForm";
import WorkOrderView from "@/features/work-orders/pages/WorkOrderView";
import Reports from "./pages/Reports";
import StockList from "@/features/inventory/pages/StockList";
import StockProductDetail from "@/features/inventory/pages/StockProductDetail";
import StockProductForm from "@/features/inventory/pages/StockProductForm";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppProvider>
          <StockProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/tickets/nuevo" element={<CreateTicket />} />
                <Route path="/tickets/:id" element={<TicketDetail />} />
                <Route path="/camaras" element={<Cameras />} />
                <Route path="/camaras/nueva" element={<CameraForm />} />
                <Route path="/camaras/:id" element={<CameraDetail />} />
                <Route path="/camaras/:id/editar" element={<CameraForm />} />
                <Route path="/mapa" element={<MapPage />} />
                <Route path="/importar" element={<ExcelImport />} />
                <Route path="/cuadrillas" element={<CrewList />} />
                <Route path="/cuadrillas/nueva" element={<CrewCreateForm />} />
                <Route path="/cuadrillas/:id" element={<CrewDetail />} />
                <Route path="/cuadrillas/:id/editar" element={<CrewEditForm />} />
                <Route path="/cuadrillas/:crewId/ticket/:ticketId" element={<CrewTicketDetail />} />
                <Route path="/cuadrillas/:id/stock" element={<CrewStock />} />
                <Route path="/vehiculos" element={<VehicleList />} />
                <Route path="/cuadrillas/:crewId/ticket/:ticketId/ot" element={<WorkOrderForm />} />
                <Route path="/ot/:otId" element={<WorkOrderView />} />
                <Route path="/stock" element={<StockList />} />
                <Route path="/stock/nuevo" element={<StockProductForm />} />
                <Route path="/stock/:id" element={<StockProductDetail />} />
                <Route path="/stock/movimientos" element={<StockMovements />} />
                <Route path="/informes" element={<Reports />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </StockProvider>
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
