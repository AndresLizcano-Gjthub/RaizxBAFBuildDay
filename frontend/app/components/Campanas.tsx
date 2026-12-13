"use client";

import { useEffect, useState } from "react";
import { fetchName, fetchStatus, Status } from "@/lib/crowdfunding";
import { INSTANCES, type CrowdfundingInstance } from "@/lib/instances";
import { formatXlm } from "@/lib/format";

type Resumen = {
  instancia: CrowdfundingInstance;
  nombre: string;
  recaudado: bigint;
  meta: bigint;
  avance: number;
  estado: string;
  activa: boolean;
};

async function leer(instancia: CrowdfundingInstance): Promise<Resumen> {
  const [nombre, s] = await Promise.all([
    fetchName(instancia.contractId),
    fetchStatus(instancia.contractId),
  ]);
  const abierta = Number(s.deadline) > Number(s.now);
  const activa = s.status === Status.Active && abierta;
  const estado = activa
    ? "Activa"
    : s.status === Status.Completed
    ? "Meta reunida"
    : s.status === Status.Withdrawn
    ? "Entregada"
    : "Cerrada";
  return {
    instancia,
    nombre,
    recaudado: BigInt(s.total_raised.toString()),
    meta: BigInt(s.goal.toString()),
    avance: Math.min(s.percent_bps / 100, 100),
    estado,
    activa,
  };
}

export function Campanas({ actual, onElegir }: { actual: string; onElegir: (i: CrowdfundingInstance) => void }) {
  const [lista, setLista] = useState<Resumen[] | null>(null);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      const r = await Promise.allSettled(INSTANCES.map(leer));
      if (!vigente) return;
      const ok = r.flatMap((x) => (x.status === "fulfilled" ? [x.value] : []));
      setLista(ok.sort((a, b) => Number(b.activa) - Number(a.activa)));
    };
    cargar();
    const reloj = setInterval(cargar, 15000);
    return () => {
      vigente = false;
      clearInterval(reloj);
    };
  }, []);

  return (
    <section className="campanas">
      <h2>Campañas de la Fundación Raíz</h2>
      {!lista && <p className="gris">Cargando campañas…</p>}
      {lista && <p className="gris">{lista.filter((c) => c.activa).length} activas de {lista.length}</p>}
      <ul>
        {lista?.map((c) => (
          <li key={c.instancia.contractId} data-elegida={c.instancia.contractId === actual}>
            <span className="estado" data-activa={c.activa}>{c.estado}</span>
            <h3>{c.nombre}</h3>
            <p>{formatXlm(c.recaudado)} de {formatXlm(c.meta)} XLM</p>
            <div className="avance"><div style={{ width: `${c.avance}%` }} /></div>
            <button type="button" onClick={() => onElegir(c.instancia)}>
              {c.activa ? "Donar a esta" : "Ver campaña"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
