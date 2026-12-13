import * as THREE from "three";

export const azar = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.3) * 43758.5453;
  return x - Math.floor(x);
};
export const limitar = (x: number) => Math.max(0, Math.min(1, x));
export const COLORES_LUZ = [0xffd27a, 0xff5a4f, 0xffe9b8, 0x6fe0a0, 0x7db8ff];
export const COLORES_BOLA = [0xb3121f, 0xd9a441, 0xe9e4da, 0x8e0f1a, 0xc9982f];

// Una rama con cientos de agujas, de largo 1 sobre el eje X
export function crearRama() {
  const pos: number[] = [];
  const col: number[] = [];
  const tono = new THREE.Color();
  for (let i = 0; i < 420; i++) {
    const t = azar(i);
    const giro = azar(i + 1000) * Math.PI * 2;
    const ancho = (1 - t) * 0.09 + 0.02;
    const base = new THREE.Vector3(t, Math.sin(giro) * ancho * 0.4 - t * t * 0.12, Math.cos(giro) * ancho);
    const dir = new THREE.Vector3(0.6, Math.sin(giro) * 0.55, Math.cos(giro)).normalize();
    const punta = base.clone().addScaledVector(dir, 0.13 + azar(i + 5) * 0.07);
    const lado = new THREE.Vector3(-dir.z, 0.3, dir.x).normalize().multiplyScalar(0.011);
    pos.push(...base.clone().add(lado).toArray(), ...base.clone().sub(lado).toArray(), ...punta.toArray());
    tono.setHSL(0.37 + azar(i + 7) * 0.04, 0.62, 0.045 + t * 0.085 + azar(i + 9) * 0.04);
    for (let v = 0; v < 3; v++) col.push(tono.r, tono.g, tono.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function crearRegalo(color: number, cinta: number, lado: number) {
  const grupo = new THREE.Group();
  const papel = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.25 });
  const liston = new THREE.MeshStandardMaterial({ color: cinta, roughness: 0.25, metalness: 0.7 });
  const caja = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  grupo.add(caja(lado, lado * 0.8, lado, papel), caja(lado * 1.03, lado * 0.82, lado * 0.16, liston), caja(lado * 0.16, lado * 0.82, lado * 1.03, liston));
  for (const s of [-1, 1]) {
    const lazo = new THREE.Mesh(new THREE.TorusGeometry(lado * 0.13, lado * 0.035, 10, 24), liston);
    lazo.position.set(s * lado * 0.11, lado * 0.47, 0);
    lazo.rotation.y = s * 0.5;
    grupo.add(lazo);
  }
  return grupo;
}
