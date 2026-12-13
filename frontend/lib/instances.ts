import campanas from "./campanas.json";

export type CrowdfundingInstance = {
  id: string;
  label: string;
  description: string;
  contractId: string;
};

export const NETWORK_PASSPHRASE = "Test SDF Network ; September 2015";
export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL || "https://soroban-testnet.stellar.org";

const ACTIVE = (process.env.NEXT_PUBLIC_CONTRACT_ID || "").trim();
const EXPIRED = (process.env.NEXT_PUBLIC_CONTRACT_ID_EXPIRED || "").trim();

// Cada campaña es un contrato. La lista la actualiza scripts/nueva-campana.sh
const DE_LA_LISTA: CrowdfundingInstance[] = campanas.map((c) => ({
  id: c.contractId,
  label: c.nombre,
  description: "Campaña de la fundación",
  contractId: c.contractId,
}));

// Las variables de entorno se mantienen para no romper despliegues anteriores
const DE_ENTORNO: CrowdfundingInstance[] = [
  { id: ACTIVE, label: "Campaña principal", description: "Campaña principal", contractId: ACTIVE },
  { id: EXPIRED, label: "Demo de entrega", description: "Meta baja para la demo", contractId: EXPIRED },
].filter((i) => i.contractId && !campanas.some((c) => c.contractId === i.contractId));

export const INSTANCES: CrowdfundingInstance[] = [...DE_LA_LISTA, ...DE_ENTORNO];

export function defaultInstance(): CrowdfundingInstance | null {
  return INSTANCES.find((i) => i.contractId === ACTIVE) ?? INSTANCES[0] ?? null;
}
