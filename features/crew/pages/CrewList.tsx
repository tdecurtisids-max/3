import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { Users, Truck, Package, ChevronRight, Plus, MapPin, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const CrewList = () => {
  const { crews, getCrewTickets } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return crews;
    return crews.filter(c =>
      (c.code || c.id).toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.members.some(m => m.name.toLowerCase().includes(q)) ||
      c.vehicle.toLowerCase().includes(q) ||
      (c.status === 'activa' && 'activa'.includes(q)) ||
      (c.status === 'inactiva' && 'inactiva'.includes(q))
    );
  }, [crews, search]);

  return (
    <Layout>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground mb-1">Cuadrillas</h1>
          <p className="text-sm text-muted-foreground">{crews.length} cuadrillas registradas.</p>
        </div>
        <Link to="/cuadrillas/nueva" className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Plus className="h-3.5 w-3.5" /> Nueva Cuadrilla
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar por nombre, miembro, vehículo, estado..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full rounded-lg border border-border bg-card pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((crew, i) => {
          const tickets = getCrewTickets(crew.id);
          const active = tickets.filter(t => t.status !== 'cerrado').length;

          return (
            <motion.div key={crew.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link
                to={`/cuadrillas/${crew.id}`}
                className="group block rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-[var(--shadow-glow)]"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">{crew.code || crew.id.slice(0, 8)}</span>
                      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${crew.status === 'activa' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                        {crew.status === 'activa' ? 'Activa' : 'Inactiva'}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-foreground">{crew.name}</h3>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" />{crew.members.length} integrantes</div>
                  {crew.zone && <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{crew.zone}</div>}
                  <div className="flex items-center gap-2"><Truck className="h-3.5 w-3.5" />{crew.vehicle}</div>
                  <div className="flex items-center gap-2"><Package className="h-3.5 w-3.5" />{crew.stock.length} items en stock</div>
                </div>

                <div className="mt-3 flex gap-2">
                  <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">{active} activo{active !== 1 ? 's' : ''}</span>
                  <span className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] text-secondary-foreground">{tickets.length} total</span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">No se encontraron cuadrillas.</p>
      )}
    </Layout>
  );
};

export default CrewList;
