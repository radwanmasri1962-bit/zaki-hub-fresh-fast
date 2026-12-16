import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";

/** Plus/minus with a typed quantity; every change is applied to the order immediately. */
export function QuantityControl({ name, value, onChange, min = 0, disabled, compact }: { name: string; value: number; onChange: (n: number) => void; min?: number; disabled?: boolean; compact?: boolean }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = (raw: string) => { const n = Math.max(min, Number(raw) || 0); setDraft(String(n)); if (n !== value) onChange(n); };
  const size = compact ? "h-8 w-8" : "h-10 w-10";
  const btn = `grid ${size} shrink-0 place-items-center rounded-full border border-primary/30 bg-white text-primary transition-colors hover:bg-primary/5 disabled:opacity-40`;
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1.5">
      <button type="button" aria-label={`Decrease ${name}`} disabled={disabled || value <= min} onClick={() => onChange(value - 1)} className={btn}><Minus className="h-4 w-4" aria-hidden /></button>
      <input aria-label={`${name} quantity`} inputMode="numeric" disabled={disabled} value={draft}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 4); setDraft(v); if (v !== "") commit(v); }}
        onBlur={() => commit(draft)} onFocus={(e) => e.target.select()}
        className={`w-full min-w-0 rounded-lg border border-input bg-white px-1 text-center font-semibold outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30 disabled:opacity-50 ${compact ? "py-1 text-sm" : "py-2 text-base"}`} />
      <button type="button" aria-label={`Increase ${name}`} disabled={disabled} onClick={() => onChange(value + 1)} className={btn}><Plus className="h-4 w-4" aria-hidden /></button>
    </div>
  );
}
