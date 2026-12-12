"use client";

import { useEffect, useState } from "react";
import { fetchTransparencia } from "@/lib/crowdfunding";

export function Transparencia({ contractId, refreshKey }: { contractId: string; refreshKey: number }) {
  const [data, setData] = useState<{ fundacion: string; verificada: boolean } | null>(null);

  useEffect(() => {
    fetchTransparencia(contractId).then(setData).catch(() => setData(null));
  }, [contractId, refreshKey]);

  if (!data) return null;

  return (
    <div className="hard-card p-6">
      <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Transparencia</h3>
      <p className="mt-2 text-sm text-white/70">
        {data.verificada ? "✅ Meta verificada" : "⏳ Meta pendiente de verificación"}
      </p>
      <a
        href={`https://stellar.expert/explorer/testnet/account/${data.fundacion}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block text-xs font-bold text-amarillo hover:underline"
      >
        Ver la cuenta de la fundación →
      </a>
    </div>
  );
}