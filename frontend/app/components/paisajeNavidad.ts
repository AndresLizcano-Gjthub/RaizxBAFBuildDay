import * as THREE from "three";
import { azar } from "./modelosNavidad";

function manchaDeLuz() {
  const el = document.createElement("canvas");
  el.width = el.height = 128;
  const c = el.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(el);
}

// Bosque nevado, luces lejanas y luna alrededor del arbol.
// Devuelve la funcion que anima las luces en cada cuadro.
export function agregarPaisaje(escena: THREE.Scene) {
  const suelo = new THREE.Mesh(
    new THREE.CircleGeometry(34, 72),
    new THREE.MeshStandardMaterial({ color: 0x35536e, roughness: 1, envMapIntensity: 0.1 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.03;
  escena.add(suelo);

  const verde = new THREE.MeshStandardMaterial({ color: 0x0f3b2a, roughness: 1, envMapIntensity: 0.2 });
  const blanco = new THREE.MeshStandardMaterial({ color: 0xc8dcea, roughness: 0.9 });
  const cono = new THREE.ConeGeometry(1, 1, 10);
  for (let i = 0; i < 90; i++) {
    const giro = (i / 90) * Math.PI * 2 + azar(i) * 0.06;
    const radio = 17 + azar(i + 1) * 11;
    const alto = 1.6 + azar(i + 2) * 2.8;
    const pino = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const capa = new THREE.Mesh(cono, verde);
      const ancho = alto * (0.34 - k * 0.07);
      capa.scale.set(ancho, alto * 0.48, ancho);
      capa.position.y = alto * (0.26 + k * 0.24);
      const nieve = new THREE.Mesh(cono, blanco);
      nieve.scale.set(ancho * 0.45, alto * 0.2, ancho * 0.45);
      nieve.position.y = capa.position.y + alto * 0.145;
      pino.add(capa, nieve);
    }
    pino.position.set(Math.cos(giro) * radio, 0, Math.sin(giro) * radio);
    escena.add(pino);
  }

  const mapa = manchaDeLuz();
  const colores = [0xff4d4d, 0xffc34d, 0x53e08a, 0xfff0c2];
  const luces = Array.from({ length: 130 }, (_, i) => {
    const material = new THREE.SpriteMaterial({ map: mapa, color: colores[i % 4], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const luz = new THREE.Sprite(material);
    const giro = azar(i + 40) * Math.PI * 2;
    const radio = 15 + azar(i + 41) * 9;
    luz.position.set(Math.cos(giro) * radio, 0.4 + azar(i + 42) * 2.8, Math.sin(giro) * radio);
    luz.scale.setScalar(0.25 + azar(i + 43) * 0.55);
    escena.add(luz);
    return material;
  });

  const luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, color: 0xfdf3d7, depthWrite: false, transparent: true }));
  luna.position.set(-11, 10, -26);
  luna.scale.setScalar(4);
  escena.add(luna);

  return (t: number) => {
    luces.forEach((m, i) => {
      m.opacity = 0.45 + Math.sin(t * 1.6 + i * 2.3) * 0.3;
    });
  };
}
