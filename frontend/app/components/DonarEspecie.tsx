"use client";

import { useState } from "react";

const PLANEADO = [
  "Útiles escolares",
  "Alimentos no perecederos",
  "Juguetes y libros",
];

// Vista de lo que viene: todavia no recibe donaciones ni pide datos
export function DonarEspecie() {
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="especie">
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)}>
        Donar en especie (próximamente)
      </button>
      {abierto && (
        <div className="especie-detalle">
          <p>
            Esta opción está pendiente para una próxima actualización. La idea
            es que puedas ofrecer:
          </p>
          <ul>
            {PLANEADO.map((cosa) => (
              <li key={cosa}>{cosa}</li>
            ))}
          </ul>
          <p>La fundación confirmará la entrega antes de darla por recibida.</p>
        </div>
      )}
    </div>
  );
}
