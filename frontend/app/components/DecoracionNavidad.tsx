"use client";

import { azar } from "./modelosNavidad";

// Numeros redondeados para que servidor y navegador dibujen lo mismo
const n = (x: number) => Number(x.toFixed(1));
const VERDES = ["#1f6b3f", "#2e8a52", "#14502f", "#3f9c62"];

type P = { x: number; y: number };
const curva = (a: P, b: P, caida: number, t: number): P => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t + 4 * caida * t * (1 - t),
});

function Rama({ a, b, caida, semilla }: { a: P; b: P; caida: number; semilla: number }) {
  const agujas: string[][] = [[], [], [], []];
  for (let i = 0; i < 520; i++) {
    const s = semilla + i;
    const p = curva(a, b, caida, i / 520);
    const angulo = azar(s) * Math.PI * 2;
    const largo = 9 + azar(s + 1) * 17;
    agujas[i % 4].push(`M${n(p.x)} ${n(p.y)}l${n(Math.cos(angulo) * largo)} ${n(Math.sin(angulo) * largo * 0.75)}`);
  }
  return (
    <g>
      {agujas.map((d, i) => (
        <path key={i} d={d.join("")} stroke={VERDES[i]} strokeWidth="1.8" strokeLinecap="round" />
      ))}
      {Array.from({ length: 46 }, (_, i) => {
        const p = curva(a, b, caida, (i + 0.5) / 46);
        return <circle key={i} cx={n(p.x)} cy={n(p.y + Math.sin(i * 0.9) * 9)} r="3" fill="url(#oro)" />;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const p = curva(a, b, caida, (i + 0.5) / 9);
        return <circle key={i} className="bombillo" style={{ animationDelay: `${n(azar(semilla + i) * 3)}s` }} cx={n(p.x)} cy={n(p.y - 8 + azar(i + semilla) * 16)} r="4.5" fill={i % 3 ? "#ffe3a1" : "#ff7a66"} />;
      })}
    </g>
  );
}

function Bola({ x, y, hilo, r, tono }: { x: number; y: number; hilo: number; r: number; tono: "roja" | "oro" }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + hilo} stroke="#d9a441" strokeWidth="1.5" />
      <rect x={x - 5} y={y + hilo - 2} width="10" height="8" rx="2" fill="#d9a441" />
      <circle cx={x} cy={y + hilo + r + 4} r={r} fill={`url(#${tono})`} />
      <ellipse cx={n(x - r * 0.35)} cy={n(y + hilo + r * 0.65 + 4)} rx={n(r * 0.22)} ry={n(r * 0.32)} fill="#fff" opacity=".55" />
    </g>
  );
}

function Mono({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="url(#roja)" stroke="#e8c36a" strokeWidth="1.5">
      <path d="M0 0C-12-24-46-22-40-4S-12 8 0 0Z" />
      <path d="M0 0C12-24 46-22 40-4S12 8 0 0Z" />
      <path d="M-3 2-24 46-13 41-6 50 2 6Z" />
      <path d="M3 2 24 46 13 41 6 50-2 6Z" />
      <circle r="8" />
    </g>
  );
}

export function DecoracionNavidad() {
  const nudos = [-20, 340, 720, 1100, 1460];
  return (
    <div aria-hidden="true">
      <style>{`
        .guirnalda { display: block; width: 100vw; margin-left: calc(50% - 50vw); height: clamp(90px, 14vw, 200px); margin-bottom: clamp(-52px, -3vw, -20px); pointer-events: none; }
        .bombillo { animation: titilar 2.4s ease-in-out infinite; filter: drop-shadow(0 0 5px #ffcf6b); }
        .nevada { position: fixed; inset: 0; z-index: 40; pointer-events: none; overflow: hidden; }
        .nevada span { position: absolute; top: -12px; border-radius: 50%; background: #fff; animation: nevar linear infinite; }
        @keyframes titilar { 50% { opacity: .35; } }
        @keyframes nevar { to { transform: translate(40px, 110vh); } }
        @media (prefers-reduced-motion: reduce) { .bombillo { animation: none; } .nevada { display: none; } }
      `}</style>
      <svg className="guirnalda" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMin slice">
        <defs>
          <radialGradient id="roja" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#ff6b6b" />
            <stop offset=".55" stopColor="#b3121f" />
            <stop offset="1" stopColor="#520810" />
          </radialGradient>
          <radialGradient id="oro" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff1bd" />
            <stop offset=".55" stopColor="#d9a441" />
            <stop offset="1" stopColor="#7a5312" />
          </radialGradient>
        </defs>
        {nudos.slice(0, -1).map((x, i) => (
          <Rama key={x} a={{ x, y: 8 }} b={{ x: nudos[i + 1], y: 8 }} caida={62} semilla={i * 900} />
        ))}
        {[180, 530, 910, 1280].map((x, i) => (
          <Bola key={x} x={x} y={74} hilo={i % 2 ? 46 : 22} r={i % 2 ? 19 : 24} tono={i % 2 ? "oro" : "roja"} />
        ))}
        {nudos.slice(1, -1).map((x) => (
          <Mono key={x} x={x} y={22} />
        ))}
      </svg>
      <div className="nevada">
        {Array.from({ length: 45 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${n(azar(i) * 100)}%`,
              width: `${n(2 + azar(i + 3) * 4)}px`,
              height: `${n(2 + azar(i + 3) * 4)}px`,
              opacity: n(0.3 + azar(i + 5) * 0.5),
              animationDuration: `${n(9 + azar(i + 7) * 12)}s`,
              animationDelay: `-${n(azar(i + 9) * 20)}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
