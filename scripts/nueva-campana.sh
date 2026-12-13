#!/usr/bin/env bash
# Crea una campaña nueva. Solo hace falta el nombre y la meta.
#
#   bash scripts/nueva-campana.sh "Navidad con Raiz" 50
#   bash scripts/nueva-campana.sh "Kits de aseo" 80 15     # dura 15 dias
set -euo pipefail
cd "$(dirname "$0")/.."

NOMBRE="${1:-}"
META="${2:-}"
DIAS="${3:-30}"
ADMIN="${ADMIN:-speaker}"
LISTA="frontend/lib/campanas.json"

if [[ -z "$NOMBRE" || ! "$META" =~ ^[1-9][0-9]*$ || ! "$DIAS" =~ ^[1-9][0-9]*$ ]]; then
  echo 'Uso: bash scripts/nueva-campana.sh "Nombre" META_XLM [DIAS]' >&2
  exit 1
fi

export FOUNDATION="${FOUNDATION:-$(stellar keys address fundacion)}"

echo "▶ Compilando el contrato"
stellar contract build --manifest-path contracts/crowdfunding/Cargo.toml

echo "▶ Publicando la campaña en testnet"
ID="$(stellar contract deploy \
  --wasm target/wasm32v1-none/release/crowdfunding.wasm \
  --source "$ADMIN" \
  --network testnet)"

bash scripts/init-crowdfunding.sh "$NOMBRE" "$META" "$((DIAS * 86400))" "$ID" "$ADMIN"

# Agrega la campaña a la lista que lee la pagina
node -e '
  const fs = require("fs");
  const [ruta, nombre, contractId] = process.argv.slice(1);
  const lista = JSON.parse(fs.readFileSync(ruta, "utf8"));
  lista.push({ nombre, contractId });
  fs.writeFileSync(ruta, JSON.stringify(lista, null, 2) + "\n");
' "$LISTA" "$NOMBRE" "$ID"

echo
echo "✅ Campaña creada: $NOMBRE ($META XLM, $DIAS dias)"
echo "Publícala en la web:"
echo "  git add $LISTA && git commit -m \"feat: agrega campana $NOMBRE\" && git push"
