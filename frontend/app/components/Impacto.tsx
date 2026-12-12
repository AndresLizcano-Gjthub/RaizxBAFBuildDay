const TOTAL_KITS = 20; // ejemplo: confirmar con la fundacion

export function Impacto({ percentBps }: { percentBps: number }) {
  const kits = Math.floor((Math.min(percentBps, 10000) / 10000) * TOTAL_KITS);

  return (
    <div className="hard-card p-6">
      <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Impacto estimado</h3>
      <p className="mt-2 text-sm text-white/70">
        Lo recaudado equivale a {kits} de {TOTAL_KITS} kits escolares.
      </p>
    </div>
  );
}