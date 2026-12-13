"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { WalletProvider, useWallet } from "./components/WalletProvider";
import { WalletButton } from "./components/WalletButton";
import { ContributeForm } from "./components/ContributeForm";
import { ContributorsList } from "./components/ContributorsList";
import { Campanas } from "./components/Campanas";
import { DonarEspecie } from "./components/DonarEspecie";
import { RefundButton } from "./components/RefundButton";
import {
  INSTANCES,
  defaultInstance,
  type CrowdfundingInstance,
} from "@/lib/instances";
import { useCrowdfunding } from "@/lib/useCrowdfunding";
import { Status } from "@/lib/crowdfunding";
import { formatXlm } from "@/lib/format";
import { Transparencia } from "./components/Transparencia";
import { Compartir } from "./components/Compartir";
import "./sobrio.css";
import { ArbolNavidad } from "./components/ArbolNavidad";
import { DecoracionNavidad } from "./components/DecoracionNavidad";

export default function Page() {
  return (
    <WalletProvider>
      <Main />
    </WalletProvider>
  );
}

function Main() {
  const fallback = useMemo(() => defaultInstance(), []);
  const [instance, setInstance] = useState<CrowdfundingInstance | null>(fallback);
  const { publicKey } = useWallet();
  const { snapshot, loading, error, refresh, refreshCount } = useCrowdfunding(
    instance?.contractId ?? null
  );

  if (!instance) {
    return <NoInstance />;
  }

  const isAdmin =
    publicKey !== null &&
    snapshot !== null &&
    publicKey === snapshot.admin;

  const status = snapshot?.status;
  const goalStroops = status ? BigInt(status.goal.toString()) : 0n;
  const raisedStroops = status ? BigInt(status.total_raised.toString()) : 0n;
  const deadline = status ? Number(status.deadline) : 0;
  const percentBps = status?.percent_bps ?? 0;
  const contributors = status?.contributors ?? 0;
  const stat = status?.status ?? Status.Active;
  const isCompleted = stat === Status.Completed || stat === Status.Withdrawn;
  const isFailed = stat === Status.Failed;

  const restante = deadline - Number(status?.now ?? 0);
  const plazo =
    restante <= 0
      ? "Plazo cerrado"
      : restante >= 172800
      ? `Quedan ${Math.floor(restante / 86400)} días`
      : `Quedan ${Math.max(1, Math.floor(restante / 3600))} horas`;

  return (
    <main className="sobrio">
      <DecoracionNavidad />
      <header className="barra">
        <Link href="/" className="marca">Meta Cumplida</Link>
        <div className="barra-acciones">
          {isAdmin && <Link href="/admin">Panel de verificación</Link>}
          <WalletButton />
        </div>
      </header>

      {loading && !snapshot && <Skeleton />}
      {error && (
        <p className="aviso">No pudimos leer la campaña. Revisa tu conexión y el ID del contrato. ({error})</p>
      )}

      {snapshot && (
        <div className="cuerpo">
          <article>
            <p className="para">Para la Fundación Raíz, de niñez y salud</p>
            <h1>{snapshot.name}</h1>
            <p className="entrada">
              Cada aporte es una raíz que hace crecer el árbol. Cuando llegue a la estrella y la meta se verifique, la donación se entrega a la Fundación Raíz.
            </p>
            <ArbolNavidad percentBps={percentBps} />

            <h2>Qué pasa con tu dinero</h2>
            <ol className="pasos">
              <li><strong>Aportas.</strong> El dinero queda en el contrato, no en manos de una persona.</li>
              <li><strong>Se verifica.</strong> Al reunir la meta, un verificador confirma que se cumplió.</li>
              <li><strong>Se entrega o vuelve.</strong> Con la verificación pasa a la Fundación Raíz. Sin ella, puedes recuperarlo.</li>
            </ol>

            <h2>Compruébalo tú</h2>
            <Transparencia contractId={instance.contractId} refreshKey={refreshCount} />
            <p>
              <a href={`https://stellar.expert/explorer/testnet/contract/${instance.contractId}`} target="_blank" rel="noreferrer">
                Ver el contrato en Stellar Expert
              </a>
            </p>
          </article>

          <aside>
            <div className="caja">
              <p className="cifra">{formatXlm(raisedStroops)} XLM</p>
              <p className="gris">recaudados de {formatXlm(goalStroops)} XLM</p>
              <div className="avance" role="progressbar" aria-valuenow={percentBps / 100} aria-valuemin={0} aria-valuemax={100}>
                <div style={{ width: `${Math.min(percentBps / 100, 100)}%` }} />
              </div>
              <p className="datos">
                <span>{contributors} {contributors === 1 ? "aportante" : "aportantes"}</span>
                <span>{plazo}</span>
              </p>

              <h3>{isCompleted ? "Meta alcanzada" : isFailed ? "Meta no cumplida" : "Haz tu aporte"}</h3>
              {isFailed ? (
                <RefundButton contractId={instance.contractId} refreshKey={refreshCount} onSuccess={refresh} />
              ) : (
                <ContributeForm
                  contractId={instance.contractId}
                  disabled={isCompleted}
                  disabledReason={isCompleted ? "Los aportes están cerrados" : undefined}
                  onSuccess={refresh}
                />
              )}
              <Compartir />
              <DonarEspecie />
            </div>
            <ContributorsList contractId={instance.contractId} refreshKey={refreshCount} />
          </aside>
        </div>
      )}

      <Campanas
        actual={instance.contractId}
        onElegir={(elegida) => {
          setInstance(elegida);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <footer>Campaña de prueba en Stellar testnet, sin dinero real. Basada en el proyecto de QuillaBlocks.</footer>
    </main>
  );
}

function Skeleton() {
  return (
    <div className="hard-card animate-pulse p-12">
      <div className="h-8 w-40 rounded bg-white/10" />
      <div className="mt-6 h-16 w-3/4 rounded bg-white/10" />
      <div className="mt-4 h-4 w-full rounded bg-white/5" />
      <div className="mt-8 h-12 w-full rounded bg-white/10" />
    </div>
  );
}

function NoInstance() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-6 text-center">
      <div className="hard-card p-10">
        <h1 className="font-sans text-3xl font-black uppercase text-amarillo">
          Falta configurar el contract ID
        </h1>
        <p className="mt-4 text-white/70">
          Despliega el contrato con <code className="rounded bg-black/30 px-1.5 py-0.5">scripts/deploy.sh</code>{" "}
          y pega el resultado en{" "}
          <code className="rounded bg-black/30 px-1.5 py-0.5">frontend/.env.local</code>:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-navy-900/80 p-4 text-left font-mono text-xs text-white/80">
{`NEXT_PUBLIC_CONTRACT_ID=C...
NEXT_PUBLIC_CONTRACT_ID_EXPIRED=C...   # opcional, instancia pre-expirada
NEXT_PUBLIC_RPC_URL=https://soroban-testnet.stellar.org`}
        </pre>
        <p className="mt-4 text-xs text-white/40">
          Luego corre <code>npm run dev</code> de nuevo.
        </p>
      </div>
    </main>
  );
}
