"use client";

import { useState } from "react";

export function Compartir() {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <button type="button" onClick={copiar} className="hard-card p-4 text-sm font-bold text-amarillo">
      {copiado ? "Enlace copiado" : "Compartir campaña"}
    </button>
  );
}