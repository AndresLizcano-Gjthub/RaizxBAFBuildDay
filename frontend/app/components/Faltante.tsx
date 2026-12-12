import { formatXlm } from "@/lib/format";

export function Faltante({ raised, goal }: { raised: bigint; goal: bigint }) {
  const falta = goal > raised ? goal - raised : BigInt(0);

  return (
    <div className="hard-card p-6">
      <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Falta</h3>
      <p className="mt-2 text-2xl font-black text-amarillo">
        {falta > BigInt(0) ? `${formatXlm(falta)} XLM` : "¡Meta reunida!"}
      </p>
    </div>
  );
}