"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { azar, limitar, crearRama, crearRegalo, COLORES_LUZ, COLORES_BOLA } from "./modelosNavidad";
import { LluviaDeRegalos } from "./LluviaDeRegalos";
import { agregarPaisaje } from "./paisajeNavidad";

function montarEscena(caja: HTMLDivElement, meta: { current: number }, alCompletar: () => void) {
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  caja.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const lienzo = (w: number, h: number, pintar: (c: CanvasRenderingContext2D) => void) => {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    pintar(el.getContext("2d")!);
    const tx = new THREE.CanvasTexture(el);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  };
  const degradado = (c: CanvasRenderingContext2D, g: CanvasGradient, pasos: [number, string][]) => {
    pasos.forEach(([p, color]) => g.addColorStop(p, color));
    c.fillStyle = g;
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  };
  const cielo = lienzo(8, 512, (c) => degradado(c, c.createLinearGradient(0, 0, 0, 512), [[0, "#040b1a"], [0.55, "#0c2138"], [0.78, "#14334a"], [1, "#081612"]]));
  escena.background = cielo;
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.3;

  const camara = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camara.position.set(0, 3, 12);
  const control = new OrbitControls(camara, renderer.domElement);
  control.enableZoom = false;
  control.enablePan = false;
  control.minPolarAngle = 1.2;
  control.maxPolarAngle = 1.62;
  control.autoRotate = !quieto;
  control.autoRotateSpeed = 0.6;
  renderer.domElement.style.touchAction = "pan-y";

  escena.add(new THREE.HemisphereLight(0x9fc0ff, 0x0d1a12, 0.7));
  const luna = new THREE.DirectionalLight(0xffedd0, 2);
  luna.position.set(4, 8, 6);
  escena.add(luna);
  const calido = new THREE.PointLight(0xffb45a, 0, 12, 1.6);
  escena.add(calido);

  const borroso = lienzo(256, 256, (c) => degradado(c, c.createRadialGradient(128, 128, 0, 128, 128, 128), [[0, "#fff"], [0.35, "#aaa"], [1, "#000"]]));
  const nieve = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0x9db6cf, roughness: 0.95, envMapIntensity: 0.2, alphaMap: borroso, transparent: true, depthWrite: false }));
  nieve.rotation.x = -Math.PI / 2;
  escena.add(nieve);

  // Matera roja con borde dorado
  const oro = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.9, roughness: 0.25 });
  const matera = new THREE.Group();
  const barro = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.65, 40), new THREE.MeshStandardMaterial({ color: 0x8e1420, roughness: 0.4, metalness: 0.2 }));
  barro.position.y = 0.33;
  const borde = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 12, 48), oro);
  borde.rotation.x = Math.PI / 2;
  borde.position.y = 0.66;
  matera.add(barro, borde);
  escena.add(matera);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 1, 14), new THREE.MeshStandardMaterial({ color: 0x4a2f1f, roughness: 1 }));
  escena.add(tronco);

  const N = 230;
  const ramas = new THREE.InstancedMesh(crearRama(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, envMapIntensity: 0.25, side: THREE.DoubleSide }), N);
  ramas.frustumCulled = false;
  escena.add(ramas);
  const datos = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    return { u, giro: i * 2.39996, var: 0.82 + azar(i + 50) * 0.32 };
  });

  const bolaGeo = new THREE.SphereGeometry(1, 32, 24);
  const bolas = Array.from({ length: 58 }, (_, i) => {
    const bola = new THREE.Mesh(bolaGeo, new THREE.MeshStandardMaterial({ color: COLORES_BOLA[i % 5], metalness: 0.92, roughness: i % 3 ? 0.18 : 0.4, envMapIntensity: 2.2 }));
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 12), oro);
    tapa.position.y = 1.05;
    bola.add(tapa);
    escena.add(bola);
    return { bola, u: 0.02 + (i / 58) * 0.86, giro: i * 2.39996 * 1.7 + 1 };
  });

  const rayas = lienzo(64, 64, (c) => {
    c.fillStyle = "#f4efe6";
    c.fillRect(0, 0, 64, 64);
    c.strokeStyle = "#b3121f";
    c.lineWidth = 16;
    for (let x = -64; x <= 128; x += 32) {
      c.beginPath();
      c.moveTo(x, 64);
      c.lineTo(x + 64, 0);
      c.stroke();
    }
  });
  rayas.wrapS = rayas.wrapT = THREE.RepeatWrapping;
  rayas.repeat.set(5, 1);
  const curva = new THREE.CatmullRomCurve3([[0, -0.2, 0], [0, 0.05, 0], [0, 0.14, 0], [0.05, 0.21, 0], [0.12, 0.18, 0], [0.13, 0.11, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const bastonGeo = new THREE.TubeGeometry(curva, 32, 0.025, 10);
  const bastonMat = new THREE.MeshStandardMaterial({ map: rayas, roughness: 0.3, emissive: 0x331111 });
  const bastones = Array.from({ length: 16 }, (_, i) => {
    const b = new THREE.Mesh(bastonGeo, bastonMat);
    escena.add(b);
    return { b, u: 0.06 + (i / 16) * 0.72, giro: i * 2.39996 + 2.6 };
  });

  const luzGeo = new THREE.SphereGeometry(1, 8, 8);
  const luces = Array.from({ length: 240 }, (_, i) => {
    const color = COLORES_LUZ[i % 5 === 0 ? 1 : i % 11 === 0 ? 3 : i % 13 === 0 ? 4 : i % 2 ? 0 : 2];
    const luz = new THREE.Mesh(luzGeo, new THREE.MeshBasicMaterial({ color }));
    escena.add(luz);
    return { luz, u: i / 240, base: new THREE.Color(color) };
  });

  const guirnalda = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 8), oro, 420);
  guirnalda.frustumCulled = false;
  escena.add(guirnalda);

  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.17 : 0.42;
    forma[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  const estrellaMat = new THREE.MeshStandardMaterial({ color: 0xe8b64c, metalness: 0.8, roughness: 0.25, emissive: 0xffc24d, emissiveIntensity: 0 });
  const estrella = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), estrellaMat);
  escena.add(estrella);

  const brillo = lienzo(128, 128, (c) => degradado(c, c.createRadialGradient(64, 64, 0, 64, 64, 64), [[0, "rgba(255,226,150,1)"], [0.25, "rgba(255,200,90,.45)"], [1, "rgba(255,190,80,0)"]]));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  halo.scale.setScalar(2.4);
  escena.add(halo);

  const regalos = [
    [-1.7, 0.9, 0.75, 0x9c1622, 0xd9a441], [1.6, 1.1, 0.9, 0x14543c, 0xf1e9d8], [-0.8, 1.8, 0.55, 0xf1e9d8, 0xb3121f],
    [0.9, 1.9, 0.6, 0xc9982f, 0x8e1420], [2.4, -0.2, 0.6, 0x9c1622, 0xf1e9d8], [-2.5, -0.1, 0.65, 0x14543c, 0xd9a441],
  ].map(([x, z, s, color, cinta], i) => {
    const r = crearRegalo(color, cinta, s);
    r.position.set(x, s * 0.4, z);
    r.rotation.y = azar(i + 3) * 1.4 - 0.7;
    escena.add(r);
    return { r, x, z, desde: 0.1 + i * 0.13 };
  });

  const copos = new THREE.BufferGeometry();
  copos.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => (azar(i + 500) - 0.5) * (i % 3 === 1 ? 12 : 18) + (i % 3 === 1 ? 6 : 0)), 3));
  const copo = new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.7 });
  const nevada = new THREE.Points(copos, copo);
  escena.add(nevada);

  const animarPaisaje = agregarPaisaje(escena);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(escena, camara));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.5, 0.45, 0.9));
  composer.addPass(new OutputPass());

  const ajustar = () => {
    const w = caja.clientWidth, h = caja.clientHeight;
    renderer.setSize(w, h);
    composer.setSize(w, h);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  };
  const observador = new ResizeObserver(ajustar);
  observador.observe(caja);
  ajustar();

  const m = new THREE.Object3D();
  const reloj = new THREE.Clock();
  let avance = quieto ? meta.current : 0;
  let completo = false;
  let cuadro = 0;

  const animar = () => {
    cuadro = requestAnimationFrame(animar);
    const dt = Math.min(reloj.getDelta(), 0.1);
    const t = reloj.elapsedTime;
    // Crece despacio: como mucho 11% por segundo
    const falta = meta.current - avance;
    avance = quieto ? meta.current : avance + Math.sign(falta) * Math.min(Math.abs(falta), dt * 0.11);

    const alto = 0.75 + 5.25 * avance;
    const piso = 0.6 * matera.scale.y;
    const radio = (u: number) => (1 - u) * alto * (0.34 + 0.24 * (1 - limitar(avance * 2.5))) + 0.05;
    const altura = (u: number) => piso + alto * (0.16 + u * 0.8);

    matera.scale.setScalar(0.55 + 0.45 * limitar(avance * 2));
    tronco.scale.set(0.22 + 1.18 * avance, alto * 0.82, 0.22 + 1.18 * avance);
    tronco.position.y = piso + alto * 0.41;

    datos.forEach((d, i) => {
      const brota = limitar((0.55 + 0.6 * avance - azar(i)) * 8);
      const largo = radio(d.u) * d.var * brota;
      m.position.set(0, altura(d.u), 0);
      m.rotation.set(0, d.giro, -0.12 + d.u * 0.65, "YZX");
      m.scale.set(largo, largo * 1.15, largo * 1.5);
      m.updateMatrix();
      ramas.setMatrixAt(i, m.matrix);
    });
    ramas.instanceMatrix.needsUpdate = true;

    bolas.forEach(({ bola, u, giro }) => {
      const visible = limitar((avance - u) * 14);
      const r = radio(u) * 0.93;
      bola.position.set(Math.cos(giro) * r, altura(u) - 0.1, -Math.sin(giro) * r);
      bola.scale.setScalar(0.125 * visible + 0.0001);
    });

    bastones.forEach(({ b, u, giro }) => {
      const r = radio(u) * 1.02;
      b.position.set(Math.cos(giro) * r, altura(u) - 0.12, -Math.sin(giro) * r);
      b.rotation.set(0, giro + Math.PI / 2, 0.25);
      b.scale.setScalar(limitar((avance - u - 0.15) * 10) * 1.15 + 0.0001);
    });

    luces.forEach(({ luz, u, base }, i) => {
      const a = u * Math.PI * 2 * 9;
      const r = radio(u * 0.95) * 1.02;
      luz.position.set(Math.cos(a) * r, altura(u * 0.95) - 0.05, -Math.sin(a) * r);
      const on = u < avance;
      luz.scale.setScalar((on ? 0.032 : 0.016 * limitar(avance * 2.5 - 0.4)) * (0.55 + avance * 0.45) + 0.0001);
      (luz.material as THREE.MeshBasicMaterial).color.copy(base).multiplyScalar(on ? 1.9 + Math.sin(t * 2.5 + i * 1.7) * 0.8 : 0.18);
    });

    for (let i = 0; i < 420; i++) {
      const u = i / 420;
      const a = -u * Math.PI * 2 * 5 + 2;
      const r = radio(u * 0.9) * (0.97 + Math.abs(Math.sin(u * 90)) * 0.04);
      m.position.set(Math.cos(a) * r, altura(u * 0.9) - Math.abs(Math.sin(u * 90)) * 0.07, -Math.sin(a) * r);
      m.rotation.set(0, 0, 0);
      m.scale.setScalar(u < (avance - 0.2) * 1.25 ? 0.026 : 0.0001);
      m.updateMatrix();
      guirnalda.setMatrixAt(i, m.matrix);
    }
    guirnalda.instanceMatrix.needsUpdate = true;

    const llego = avance >= 0.999;
    estrella.position.set(0, piso + alto * 0.98 + 0.12, 0);
    estrella.scale.setScalar(limitar((avance - 0.3) * 2) + 0.0001);
    estrella.rotation.y = t * 0.6;
    estrellaMat.emissiveIntensity = llego ? 1.7 + Math.sin(t * 3) * 0.4 : 0.08;
    halo.position.copy(estrella.position);
    halo.material.opacity = llego ? 0.75 + Math.sin(t * 3) * 0.15 : 0;
    calido.position.set(0, altura(0.4), 1.5);
    calido.intensity = avance * 6;
    if (llego && !completo) alCompletar();
    completo = llego;

    regalos.forEach(({ r, desde, x, z }) => {
      r.position.set(x * (0.55 + 0.45 * avance), r.position.y, z * (0.55 + 0.45 * avance));
      r.scale.setScalar(limitar((avance - desde) * 6) + 0.0001);
    });
    if (!quieto) {
      const p = copos.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) < 0 ? 12 : p.getY(i) - dt * 0.45);
      p.needsUpdate = true;
    }

    // La camara se aleja a medida que el arbol crece
    const lejos = (3.6 + 10.8 * avance) * Math.max(1, 0.85 / camara.aspect);
    control.target.y = piso + alto * 0.45;
    const desde = camara.position.clone().sub(control.target).setLength(lejos);
    camara.position.copy(control.target).add(desde);
    control.update();
    animarPaisaje(quieto ? 0 : t);
    composer.render();
  };
  animar();

  return () => {
    cancelAnimationFrame(cuadro);
    observador.disconnect();
    control.dispose();
    escena.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((x) => x.dispose());
      }
    });
    pmrem.dispose();
    composer.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

export function ArbolNavidad({ percentBps }: { percentBps: number }) {
  const caja = useRef<HTMLDivElement>(null);
  const real = Math.min(percentBps, 10000) / 10000;
  const meta = useRef(real);
  const [demo, setDemo] = useState(false);
  const [lluvia, setLluvia] = useState(0);
  const [sin3d, setSin3d] = useState(false);

  useEffect(() => {
    meta.current = demo ? 1 : real;
  }, [demo, real]);

  useEffect(() => {
    if (!caja.current) return;
    try {
      return montarEscena(caja.current, meta, () => setLluvia((n) => n + 1));
    } catch {
      setSin3d(true);
    }
  }, []);

  useEffect(() => {
    if (!lluvia) return;
    const fin = setTimeout(() => setLluvia(0), 9500);
    return () => clearTimeout(fin);
  }, [lluvia]);

  return (
    <div className="escena">
      <style>{`
        .escena { position: relative; border-radius: 16px; overflow: hidden; border: 1px solid rgba(217,164,65,.45); background: #07140f; }
        .escena-lienzo { height: clamp(440px, 70vh, 640px); cursor: grab; }
        .escena-pie { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 18px; background: linear-gradient(transparent, rgba(3,10,7,.9)); color: #f6efdf; font-size: 14px; pointer-events: none; }
        .escena-pie button { pointer-events: auto; padding: 8px 14px; }
      `}</style>
      <div ref={caja} className="escena-lienzo" role="img" aria-label={`Árbol de Navidad que muestra el ${Math.round(real * 100)}% de la meta`} />
      {sin3d && <p style={{ padding: 16, color: "#f6efdf" }}>Tu navegador no puede mostrar el árbol en 3D.</p>}
      <div className="escena-pie">
        <span>{demo ? "Vista previa: así se verá al cumplir la meta" : `El árbol va en ${Math.round(real * 100)}%`}</span>
        <button type="button" onClick={() => setDemo((d) => !d)}>
          {demo ? "Volver al avance real" : "Ver el árbol completo"}
        </button>
      </div>
      {lluvia > 0 && <LluviaDeRegalos key={lluvia} />}
    </div>
  );
}
