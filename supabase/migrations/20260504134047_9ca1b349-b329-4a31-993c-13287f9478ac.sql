-- Migrar tickets a nuevo flujo de estados
-- 1) Backup del estado anterior y mapeo a nuevos valores
UPDATE public.tickets SET status = CASE
  WHEN status = 'abierto' AND crew_id IS NULL THEN 'pendiente_asignacion'
  WHEN status = 'abierto' AND crew_id IS NOT NULL THEN 'asignado'
  WHEN status = 'en_proceso' THEN 'en_ejecucion'
  WHEN status = 'en_visita' THEN 'en_ejecucion'
  WHEN status = 'cerrado' THEN 'cerrado'
  ELSE 'pendiente_asignacion'
END;

-- 2) Cambiar default de la columna
ALTER TABLE public.tickets ALTER COLUMN status SET DEFAULT 'pendiente_asignacion';

-- 3) Agregar columnas para resultado de trabajo (cierre del ticket)
ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS work_tasks jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS work_materials jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS work_notes text DEFAULT '',
  ADD COLUMN IF NOT EXISTS finished_at timestamptz,
  ADD COLUMN IF NOT EXISTS closed_at timestamptz,
  ADD COLUMN IF NOT EXISTS postpone_reason text DEFAULT '';