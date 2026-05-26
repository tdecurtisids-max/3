import { useState, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import * as XLSX from 'xlsx';
import { Camera } from '@/types';
import { Layout } from '@/components/Layout';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const EMPTY_CAMERA_BASE: Omit<Camera, 'id'> = {
  codigo: '', cvv: '', url: '', domicilio: '', latitud: null, longitud: null,
  estado: 'operativa', motivo: '', tipo: '', tecnologia: '', modelo: '',
  fecha_instalacion: '', micro_sd: '', camion: '', ip: '', fo: '', mac: '',
  link_cao: '', mantenimiento: '', fecha_ultimo_mantenimiento: '',
  observaciones: '', ot_camara: '', modelo_camara: '', numero_serie: '',
};

const ExcelImport = () => {
  const { importCameras, cameras, addCamera } = useApp();
  const [imported, setImported] = useState<Camera[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setSuccess(false);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json<any>(ws);

        for (const row of data) {
          const cam: Partial<Camera> = {
            codigo: String(row['CVV'] || row['codigo'] || row['ID'] || ''),
            domicilio: String(row['DOMICILIO'] || row['domicilio'] || row['Ubicacion'] || ''),
            latitud: Number(row['LATITUD'] || row['latitud'] || 0) || null,
            longitud: Number(row['LONGITUD'] || row['longitud'] || 0) || null,
            estado: String(row['ESTADO'] || row['estado'] || 'operativa'),
            tipo: String(row['TIPO'] || row['tipo'] || ''),
            tecnologia: String(row['TECNOLOGIA'] || row['tecnologia'] || ''),
            modelo: String(row['MODELO'] || row['modelo'] || ''),
            ip: String(row['IP'] || row['ip'] || ''),
            fo: String(row['FO'] || row['fo'] || ''),
            mac: String(row['MAC'] || row['mac'] || ''),
            micro_sd: String(row['MICRO SD'] || row['micro_sd'] || ''),
            numero_serie: String(row['NUMERO DE SERIE'] || row['numero_serie'] || ''),
            modelo_camara: String(row['MODELO CAMARA'] || row['modelo_camara'] || ''),
            observaciones: String(row['OBSERVACIONES'] || row['observaciones'] || ''),
          };

          if (cam.codigo) {
            await addCamera(cam);
          }
        }

        setSuccess(true);
      } catch {
        setError('Error al procesar el archivo. Verificá el formato.');
      }
    };
    reader.readAsBinaryString(file);
  }, [addCamera]);

  return (
    <Layout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold text-foreground mb-1">Importar Cámaras</h1>
        <p className="text-sm text-muted-foreground mb-6">Cargá un archivo Excel con el listado de cámaras del sistema.</p>

        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <FileSpreadsheet className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground mb-1">Columnas esperadas:</p>
          <p className="font-mono text-xs text-primary mb-6">CVV · DOMICILIO · LATITUD · LONGITUD · ESTADO · TIPO · TECNOLOGIA · MODELO · IP · FO · MAC</p>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            <Upload className="h-4 w-4" />
            Seleccionar archivo
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="hidden" />
          </label>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex items-center gap-2 rounded-lg border border-status-closed/30 bg-status-closed/10 p-3 text-sm text-status-closed">
            <CheckCircle className="h-4 w-4" />
            Cámaras importadas correctamente.
          </motion.div>
        )}

        <div className="mt-6">
          <h2 className="text-sm font-medium text-foreground mb-3">Cámaras en sistema ({cameras.length})</h2>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-3 py-2 text-left font-mono text-xs text-muted-foreground">Código</th>
                  <th className="px-3 py-2 text-left text-xs text-muted-foreground">Domicilio</th>
                  <th className="px-3 py-2 text-left text-xs text-muted-foreground">Estado</th>
                  <th className="px-3 py-2 text-left font-mono text-xs text-muted-foreground">IP</th>
                </tr>
              </thead>
              <tbody>
                {cameras.map(cam => (
                  <tr key={cam.id} className="border-b border-border last:border-0 hover:bg-muted/10 transition-colors">
                    <td className="px-3 py-2 font-mono text-xs text-primary">{cam.codigo || '—'}</td>
                    <td className="px-3 py-2 text-foreground">{cam.domicilio || '—'}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{cam.estado}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{cam.ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ExcelImport;
