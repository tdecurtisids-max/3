import { useMemo } from "react";

export function useSearch<T>(
  data: T[],
  search: string,
  fields: ((item: T) => string | undefined)[]
) {
  return useMemo(() => {
    if (!search.trim()) return data;

    const q = search.toLowerCase();

    return data.filter(item =>
      fields.some(fn =>
        (fn(item) || "").toLowerCase().includes(q)
      )
    );
  }, [data, search, fields]);
}