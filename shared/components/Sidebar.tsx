import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Plus, Camera, Map, FileSpreadsheet, Users, BarChart3, Package, Truck } from 'lucide-react';

const navSections = [
  {
    label: 'Tickets',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/tickets/nuevo', icon: Plus, label: 'Nuevo Ticket' },
    ],
  },
  {
    label: 'Cuadrillas',
    items: [
      { to: '/cuadrillas', icon: Users, label: 'Cuadrillas' },
      { to: '/vehiculos', icon: Truck, label: 'Vehículos' },
    ],
  },
  {
    label: 'Cámaras',
    items: [
      { to: '/camaras', icon: Camera, label: 'Cámaras' },
      { to: '/mapa', icon: Map, label: 'Mapa' },
      { to: '/importar', icon: FileSpreadsheet, label: 'Importar Excel' },
    ],
  },
  {
    label: 'Stock',
    items: [
      { to: '/stock', icon: Package, label: 'Inventario' },
    ],
  },
  {
    label: 'Informes',
    items: [
      { to: '/informes', icon: BarChart3, label: 'Informes' },
    ],
  },
];

export const Sidebar = () => {
  const { pathname } = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-sidebar">
      <div className="flex h-16 items-center gap-3 border-b border-border px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Camera className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-foreground">CamTrack</h1>
          <p className="text-[10px] font-mono text-muted-foreground">GESTIÓN DE TICKETS</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        {navSections.map((section, i) => (
          <div key={section.label}>
            {i > 0 && <div className="my-2 border-t border-border" />}
            <p className="mb-1 px-3 text-[10px] font-mono uppercase text-muted-foreground tracking-wider">{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(({ to, icon: Icon, label }) => {
                const active = pathname === to || (to !== '/' && pathname.startsWith(to));
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                      active
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-4">
        <p className="text-[10px] font-mono text-muted-foreground">v1.1 · Operaciones</p>
      </div>
    </aside>
  );
};
