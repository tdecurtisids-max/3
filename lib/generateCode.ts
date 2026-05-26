import { supabase } from './supabase';

/**
 * Generates the next incremental short code for a given entity.
 * E.g.: TCK-001, TCK-002, CAM-001, CRW-001, OT-001
 */
export async function generateCode(
  table: string,
  prefix: string,
  codeColumn = 'code'
): Promise<string> {
  // Get the last code ordered descending
  const { data, error } = await supabase
    .from(table)
    .select(codeColumn)
    .not(codeColumn, 'is', null)
    .order(codeColumn, { ascending: false })
    .limit(1);

  if (error) {
    console.error(`Error fetching last code from ${table}:`, error.message);
  }

  let nextNumber = 1;

  if (data && data.length > 0) {
    const lastCode = data[0][codeColumn] as string;
    if (lastCode) {
      const parts = lastCode.split('-');
      const lastNum = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextNumber = lastNum + 1;
      }
    }
  }

  return `${prefix}-${String(nextNumber).padStart(3, '0')}`;
}
