const TOTAL_KITS = 20; // ejemplo: confirmar con la fundacion

export function Impacto({ percentBps }: { percentBps: number }) {
  const avance = Math.min(percentBps, 10000) / 10000;
  const kits = Math.floor(avance * TOTAL_KITS);
  const faltan = TOTAL_KITS - kits;

  return (
    <div className="hard-card p-6">
      <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">
        Impacto estimado
      </h3>
      <p className="mt-2 text-2xl font-black text-amarillo">
        {kits} de {TOTAL_KITS} kits
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-verde transition-all"
          style={{ width: `${avance * 100}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-white/70">
        {faltan > 0
          ? `Faltan ${faltan} kits escolares por financiar.`
          : "Todos los kits escolares quedaron financiados."}
      </p>
    </div>
  );
}