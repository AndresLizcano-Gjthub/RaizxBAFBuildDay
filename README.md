# Meta Cumplida

Donaciones para la Fundación Raíz (niñez y salud) que solo se entregan cuando la meta se verifica.

**Demo:** https://raizx-baf-build-day-frontend.vercel.app

**Video Demostracion:** https://youtu.be/W6bxse1gRh0?si=e3D0d8RDLUNgy0uA

Proyecto para el hackathon Raíz de BAF, reto "Donación que se libera por metas". Funciona en **Stellar testnet**: no usa dinero real ni datos de niños o pacientes. La cuenta que recibe los fondos es de prueba.

## El problema

Quien dona rara vez puede comprobar qué pasó con su aporte.

## Cómo funciona

1. La persona aporta XLM de prueba con su billetera Freighter.
2. El dinero queda retenido en un contrato Soroban.
3. Al reunir la meta, un verificador confirma que se cumplió.
4. Con la verificación, los fondos pueden entregarse a la cuenta de la fundación.
5. Si no se reúne la meta, o no se verifica dentro de los 7 días siguientes al plazo, cada donante puede recuperar su aporte.

## Qué incluye

- Árbol de Navidad en 3D que crece con lo recaudado y celebra la meta con una lluvia de regalos.
- Lista de campañas con su avance y estado.
- Creación de campañas con un solo comando.
- Panel `/admin` para verificar y entregar.
- Enlaces a Stellar Expert para comprobar el contrato y la cuenta receptora.

## Crear una campaña

Se necesitan Stellar CLI, Rust, Node.js y dos identidades de testnet:

```bash
stellar keys generate speaker --network testnet --fund
stellar keys generate fundacion --network testnet --fund
npm install
bash scripts/nueva-campana.sh "Navidad con Raiz" 50      # nombre y meta en XLM
```

El tercer dato es opcional y fija la duración en días (30 por defecto). El script agrega la campaña a `frontend/lib/campanas.json`; al subir ese archivo, la web la muestra.

## Correr en local

```bash
npm install
npm run build --workspace=crowdfunding-client
npm run dev
```

## Pruebas

```bash
cargo test -p crowdfunding
```

## Estructura

| Carpeta | Contenido |
|---|---|
| `contracts/crowdfunding` | Contrato en Rust (Soroban) |
| `frontend` | Web en Next.js |
| `packages/crowdfunding-client` | Cliente TypeScript generado del contrato |
| `scripts` | Despliegue y creación de campañas |

## Límites actuales

- El verificador es la misma cuenta que administra la campaña.
- Las campañas se crean desde la terminal, no desde la web.
- La donación en especie está anunciada, pero todavía no funciona.

## Lo que sigue

- Verificador independiente de quien administra.
- Entregas por etapas según avances comprobados.
- Donaciones en especie confirmadas por la fundación.

## Créditos

Basado en [QuillaBlocks/crowdfunding-dapp](https://github.com/QuillaBlocks/crowdfunding-dapp) (licencia MIT). Sobre esa base se agregaron el pago a la fundación, la verificación de la meta, la devolución sin verificación, las campañas y el diseño navideño.
