import { azar } from "./modelosNavidad";

export function LluviaDeRegalos() {
  const papeles = ["#b3121f", "#14543c", "#d9a441", "#f1e9d8"];
  return (
    <div className="lluvia" aria-hidden="true">
      <style>{`
        .lluvia { position: fixed; inset: 0; z-index: 60; pointer-events: none; overflow: hidden; }
        .caida { position: absolute; top: -80px; width: var(--l); height: var(--l); perspective: 400px; animation: caer linear forwards; }
        .cubo { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; animation: girar linear infinite; }
        .cubo i { position: absolute; inset: 0; border: 1px solid rgba(0,0,0,.18); }
        @keyframes caer { to { transform: translateY(115vh); } }
        @keyframes girar { from { transform: rotateX(-20deg) rotateY(0); } to { transform: rotateX(340deg) rotateY(360deg); } }
        @media (prefers-reduced-motion: reduce) { .lluvia { display: none; } }
      `}</style>
      {Array.from({ length: 70 }, (_, i) => {
        const papel = papeles[i % 4];
        const cinta = i % 4 === 2 ? "#8e1420" : i % 4 === 3 ? "#b3121f" : "#e8c36a";
        return (
          <div key={i} className="caida" style={{ left: `${azar(i) * 100}%`, animationDelay: `${azar(i + 2) * 3}s`, animationDuration: `${3.5 + azar(i + 4) * 3}s`, ["--l" as string]: `${18 + azar(i + 6) * 30}px` }}>
            <div className="cubo" style={{ animationDuration: `${2 + azar(i + 8) * 3}s` }}>
              {["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(270deg)", "rotateX(90deg)", "rotateX(-90deg)"].map((cara) => (
                <i key={cara} style={{ transform: `${cara} translateZ(calc(var(--l) / 2))`, background: `linear-gradient(90deg, transparent 42%, ${cinta} 42% 58%, transparent 58%), ${papel}` }} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
