import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

// Only non-sensitive controls. Forget the values when the tab closes.
const selections = new Map<string, Map<string, number | boolean | null>>();
export function useEntryState<T extends number | boolean | null>(name: string, initial: T) {
  const { key } = useLocation();
  const [value, set] = useState<T>(() => (selections.get(key)?.get(name) ?? initial) as T);
  useLayoutEffect(() => {
    const row = selections.get(key) ?? new Map();
    row.set(name, value);
    selections.set(key, row);
    if (selections.size > 80) selections.delete(selections.keys().next().value!);
  }, [key, name, value]);
  return [value, set] as const;
}
