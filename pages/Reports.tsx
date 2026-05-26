import { useState, useMemo } from 'react';
import { Layout } from '@/components/Layout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { CalendarIcon, Download, Printer, FileSpreadsheet, Clock, Zap, TrendingUp, BarChart3 } from 'lucide-react';
import { format, parseISO, differenceInMinutes, startOfWeek, startOfMonth, endOfWeek, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Ticket } from '@/types';
import { motion } from 'framer-motion';

const CHART_COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const formatDuration = (minutes: number) => {
  if (!minutes || !isFinite(minutes)) return '—';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const getResolutionMinutes = (ticket: Ticket): number | null => {
  if (ticket.status !== 'cerrado' || !ticket.crewAssignment?.workResult?.completedAt) return null;
  const created = parseISO(ticket.createdAt);
  const completed = parseISO(ticket.crewAssignment.workResult.completedAt);
  return differenceInMinutes(completed, created);
};

const Reports = () => {
  const { tickets, crews, workOrders } = useApp();

  const [dateFrom, setDateFrom] = useState<Date | undefined>(subMonths(new Date(), 3));
  const [dateTo, setDateTo] = useState<Date | undefined>(new Date());
  const [periodType, setPeriodType] = useState<'semana' | 'mes'>('semana');
  const [selectedCrew, setSelectedCrew] = useState<string>('todas');
  const [workTypeFilter, setWorkTypeFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  const filtered = useMemo(() => {
    return tickets.filter(t => {
      const d = parseISO(t.createdAt);
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      if (selectedCrew !== 'todas' && t.crewAssignment?.crewId !== selectedCrew) return false;
      if (workTypeFilter !== 'todos' && t.workType !== workTypeFilter) return false;
      if (statusFilter === 'cerrado' && t.status !== 'cerrado') return false;
      if (statusFilter === 'aplazado' && t.crewAssignment?.crewWorkStatus !== 'aplazado') return false;
      return true;
    });
  }, [tickets, dateFrom, dateTo, selectedCrew, workTypeFilter, statusFilter]);

  // Summary
  const summary = useMemo(() => {
    const total = filtered.length;
    const asistencias = filtered.filter(t => t.workType === 'asistencia').length;
    const mantenimientos = filtered.filter(t => t.workType === 'mantenimiento').length;

    const resolutionTimes = filtered.map(getResolutionMinutes).filter((v): v is number => v !== null);
    const avgTime = resolutionTimes.length ? resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length : 0;
    const fastest = resolutionTimes.length ? Math.min(...resolutionTimes) : 0;
    const slowest = resolutionTimes.length ? Math.max(...resolutionTimes) : 0;

    return { total, asistencias, mantenimientos, avgTime, fastest, slowest };
  }, [filtered]);

  // Crew performance
  const crewPerformance = useMemo(() => {
    return crews.map(crew => {
      const crewTickets = filtered.filter(t => t.crewAssignment?.crewId === crew.id);
      const asist = crewTickets.filter(t => t.workType === 'asistencia').length;
      const mant = crewTickets.filter(t => t.workType === 'mantenimiento').length;
      const times = crewTickets.map(getResolutionMinutes).filter((v): v is number => v !== null);
      const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
      return { name: crew.name, tickets: crewTickets.length, asistencias: asist, mantenimientos: mant, avgTime: avg };
    }).filter(c => c.tickets > 0);
  }, [crews, filtered]);

  // Period breakdown
  const periodData = useMemo(() => {
    if (!dateFrom || !dateTo) return [];
    const periods: { label: string; start: Date; end: Date }[] = [];

    if (periodType === 'semana') {
      let current = startOfWeek(dateFrom, { locale: es });
      while (current <= dateTo) {
        const end = endOfWeek(current, { locale: es });
        periods.push({ label: `Sem ${format(current, 'dd/MM')}`, start: current, end });
        current = new Date(end.getTime() + 86400000);
      }
    } else {
      let current = startOfMonth(dateFrom);
      while (current <= dateTo) {
        const end = endOfMonth(current);
        periods.push({ label: format(current, 'MMM yyyy', { locale: es }), start: current, end });
        current = new Date(end.getTime() + 86400000);
      }
    }

    return periods.map(p => {
      const pTickets = filtered.filter(t => {
        const d = parseISO(t.createdAt);
        return isWithinInterval(d, { start: p.start, end: p.end });
      });
      const times = pTickets.map(getResolutionMinutes).filter((v): v is number => v !== null);
      const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
      return {
        label: p.label,
        tickets: pTickets.length,
        asistencias: pTickets.filter(t => t.workType === 'asistencia').length,
        mantenimientos: pTickets.filter(t => t.workType === 'mantenimiento').length,
        avgTime: Math.round(avg),
      };
    });
  }, [filtered, dateFrom, dateTo, periodType]);

  // Pie data
  const pieData = [
    { name: 'Asistencias', value: summary.asistencias },
    { name: 'Mantenimientos', value: summary.mantenimientos },
  ].filter(d => d.value > 0);

  const handlePrint = () => window.print();

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-mono text-foreground">Informes</h1>
            <p className="text-sm text-muted-foreground">Estadísticas y rendimiento operativo</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-1" /> Imprimir
            </Button>
            <Button variant="outline" size="sm" disabled>
              <Download className="h-4 w-4 mr-1" /> PDF
            </Button>
            <Button variant="outline" size="sm" disabled>
              <FileSpreadsheet className="h-4 w-4 mr-1" /> Excel
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* Date From */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-muted-foreground">Desde</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left text-xs", !dateFrom && "text-muted-foreground")}>
                      <CalendarIcon className="h-3 w-3 mr-1" />
                      {dateFrom ? format(dateFrom, 'dd/MM/yy') : 'Desde'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              {/* Date To */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-muted-foreground">Hasta</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left text-xs", !dateTo && "text-muted-foreground")}>
                      <CalendarIcon className="h-3 w-3 mr-1" />
                      {dateTo ? format(dateTo, 'dd/MM/yy') : 'Hasta'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={dateTo} onSelect={setDateTo} className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              {/* Period */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-muted-foreground">Período</label>
                <Select value={periodType} onValueChange={(v: 'semana' | 'mes') => setPeriodType(v)}>
                  <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semana">Semana</SelectItem>
                    <SelectItem value="mes">Mes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Crew */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-muted-foreground">Cuadrilla</label>
                <Select value={selectedCrew} onValueChange={setSelectedCrew}>
                  <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas</SelectItem>
                    {crews.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {/* Work Type */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-muted-foreground">Tipo</label>
                <Select value={workTypeFilter} onValueChange={setWorkTypeFilter}>
                  <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="asistencia">Asistencia</SelectItem>
                    <SelectItem value="mantenimiento">Mantenimiento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-muted-foreground">Estado</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="cerrado">Cerrado</SelectItem>
                    <SelectItem value="aplazado">Aplazado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Tickets', value: summary.total, icon: BarChart3 },
            { label: 'Asistencias', value: summary.asistencias, icon: Zap },
            { label: 'Mantenimientos', value: summary.mantenimientos, icon: TrendingUp },
            { label: 'Tiempo Promedio', value: formatDuration(summary.avgTime), icon: Clock },
            { label: 'Más Rápido', value: formatDuration(summary.fastest), icon: Zap },
            { label: 'Más Largo', value: formatDuration(summary.slowest), icon: Clock },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="pt-4 pb-4 px-4">
                  <div className="flex items-center gap-2 mb-1">
                    <s.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[10px] font-mono uppercase text-muted-foreground">{s.label}</span>
                  </div>
                  <p className="text-xl font-bold font-mono text-foreground">{s.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Bar Chart - Tickets por período */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-mono">Tickets por {periodType === 'semana' ? 'Semana' : 'Mes'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={periodData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="asistencias" name="Asistencias" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="mantenimientos" name="Mantenimientos" fill={CHART_COLORS[1]} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pie Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-mono">Asistencia vs Mantenimiento</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-muted-foreground">Sin datos</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Line Chart - Tiempo promedio */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-mono">Tiempo Promedio de Resolución</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={periodData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" tickFormatter={v => formatDuration(v)} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatDuration(v)} />
                    <Line type="monotone" dataKey="avgTime" name="Tiempo Promedio" stroke={CHART_COLORS[0]} strokeWidth={2} dot={{ fill: CHART_COLORS[0] }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Crew Performance Table */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono">Rendimiento por Cuadrilla</CardTitle>
          </CardHeader>
          <CardContent>
            {crewPerformance.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs font-mono">Cuadrilla</TableHead>
                    <TableHead className="text-xs font-mono text-center">Tickets</TableHead>
                    <TableHead className="text-xs font-mono text-center">Asistencias</TableHead>
                    <TableHead className="text-xs font-mono text-center">Mantenimientos</TableHead>
                    <TableHead className="text-xs font-mono text-center">Tiempo Promedio</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {crewPerformance.map(c => (
                    <TableRow key={c.name}>
                      <TableCell className="font-medium text-sm">{c.name}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{c.tickets}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{c.asistencias}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{c.mantenimientos}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{formatDuration(c.avgTime)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">Sin datos de cuadrillas en el rango seleccionado</p>
            )}
          </CardContent>
        </Card>

        {/* Period Activity Table */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono">Actividad por {periodType === 'semana' ? 'Semana' : 'Mes'}</CardTitle>
          </CardHeader>
          <CardContent>
            {periodData.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs font-mono">Período</TableHead>
                    <TableHead className="text-xs font-mono text-center">Tickets</TableHead>
                    <TableHead className="text-xs font-mono text-center">Asistencias</TableHead>
                    <TableHead className="text-xs font-mono text-center">Mantenimientos</TableHead>
                    <TableHead className="text-xs font-mono text-center">Tiempo Promedio</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {periodData.map(p => (
                    <TableRow key={p.label}>
                      <TableCell className="font-medium text-sm">{p.label}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{p.tickets}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{p.asistencias}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{p.mantenimientos}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{formatDuration(p.avgTime)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">Sin datos en el rango seleccionado</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </Layout>
  );
};

export default Reports;
