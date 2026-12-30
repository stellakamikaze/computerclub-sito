// Il teatro del mago: il personaggio snodato, gli oggetti da distruggere e gli effetti. Tutto è deterministico: il caso ha un
// seme fisso e il tempo avanza a passi di 1/30 di secondo, quindi due render dello stesso corto sono identici.
import * as THREE from "../../strumenti/node_modules/three/build/three.module.js";
export { THREE };

export const C = {
  carta: "#fbfaf6", nero: "#121212", blu: "#2f86e8", bluScuro: "#1a5fb4", rosso: "#e2262b", salvia: "#b4bd97", cassa: "#ddd3bb", cassaScura: "#a2977c",
  pelle: "#f0c4a0", giallo: "#ffd34d", arancio: "#ff7a1a", viola: "#7a3fd1", fosforo: "#7dff8a", vetro: "#10231c", fumo: "#3a3630",
};
export const FPS = 30;

let seme = 7;
export const semina = n => { seme = n; };
export const caso = (a = 0, b = 1) => { seme = (seme * 1664525 + 1013904223) >>> 0; return a + (b - a) * seme / 4294967296; };

// ───────── il tempo ─────────
export const curve = {
  piana: x => x, dolce: x => x * x * (3 - 2 * x), scatto: x => 1 - (1 - x) ** 4, carica: x => x ** 3,
  molla: x => x === 1 ? 1 : 1 - Math.cos(x * 11) * Math.exp(-5 * x), oltre: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,
};
/** Il valore al tempo t di una fila di chiavi [tempo, valore, curva d'arrivo]. */
export function via(t, chiavi) {
  if (t <= chiavi[0][0]) return chiavi[0][1];
  for (let i = 1; i < chiavi.length; i++) {
    const [tb, vb, c = "dolce"] = chiavi[i], [ta, va] = chiavi[i - 1];
    if (t <= tb) return va + (vb - va) * curve[c]((t - ta) / (tb - ta));
  }
  return chiavi.at(-1)[1];
}

// ───────── le forme ─────────
const bordo = new THREE.MeshBasicMaterial({ color: C.nero, side: THREE.BackSide });
export const tinta = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
/** Un pezzo col suo contorno nero da fumetto. */
export function pezzo(padre, geo, mat, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], contorno = 0.022) {
  const m = new THREE.Mesh(geo, typeof mat === "string" ? tinta(mat) : mat);
  m.position.set(x, y, z); m.rotation.set(a, b, c); padre.add(m);
  if (contorno) {
    geo.computeBoundingBox();
    const s = geo.boundingBox.getSize(new THREE.Vector3()), o = new THREE.Mesh(geo, bordo), q = geo.boundingBox.getCenter(new THREE.Vector3());
    const f = v => 1 + 2 * contorno / Math.max(v, 0.04);
    o.scale.set(f(s.x), f(s.y), f(s.z)); o.position.set(q.x * (1 - o.scale.x), q.y * (1 - o.scale.y), q.z * (1 - o.scale.z)); m.add(o);
  }
  return m;
}
const box = (...a) => new THREE.BoxGeometry(...a), cono = (...a) => new THREE.ConeGeometry(...a), cil = (...a) => new THREE.CylinderGeometry(...a), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);

export function pixel(tela, giri = 1) {
  const x = new THREE.CanvasTexture(tela);
  x.magFilter = x.minFilter = THREE.NearestFilter; x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(giri, giri);
  return x;
}
export function tela(w, h, disegna) { const t = document.createElement("canvas"); t.width = w; t.height = h; disegna(t.getContext("2d")); return t; }
const stelle = colore => pixel(tela(128, 128, g => {
  g.fillStyle = colore; g.fillRect(0, 0, 128, 128);
  for (const [x, y, luna] of [[14, 18, 0], [58, 10, 1], [100, 26, 0], [36, 52, 1], [82, 60, 0], [112, 82, 1], [20, 92, 0], [62, 104, 1], [104, 114, 0]]) {
    g.fillStyle = C.carta; g.beginPath();
    if (luna) { g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = colore; g.beginPath(); g.arc(x + 4, y - 2, 7, 0, 7); }
    else for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.5 : 9, a = Math.PI / 5 * i - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.fill();
  }
}), 2);

// ───────── il mago ─────────
export const POSA = {
  x: 0, y: 0, z: 0, giro: 0, piega: 0, storto: 0, schiaccia: 0, taglia: 1, passo: 0, ampio: 0,
  testaX: 0, testaY: 0, testaZ: 0, bocca: 0, larga: 0, rabbia: 0.4, occhi: 1, cappelloY: 0, cappelloGiro: 0,
  sAlza: 0.15, sApre: 0.25, sGomito: 0.3, dAlza: 0.15, dApre: 0.25, dGomito: 0.3, polso: 0,
};
export class Mago {
  constructor(scena, colore = C.blu) {
    const stoffa = tinta("#ffffff", { map: stelle(colore) }), pelle = tinta(C.pelle), pelo = tinta(C.carta), nero = tinta(C.nero);
    const r = this.radice = new THREE.Group(); scena.add(r);
    const corpo = this.corpo = new THREE.Group(); r.add(corpo);
    this.scarpe = [-1, 1].map(s => pezzo(r, box(0.24, 0.13, 0.46), "#6f7a52", [s * 0.2, 0.065, 0.12]));
    pezzo(corpo, cono(0.72, 1.75, 8), stoffa, [0, 0.96, 0]);
    pezzo(corpo, cil(0.36, 0.4, 0.09, 8), C.rosso, [0, 0.98, 0]);
    const t = this.testa = new THREE.Group(); t.position.set(0, 1.78, 0.04); corpo.add(t);
    pezzo(t, ico(0.29), pelle);
    pezzo(t, cono(0.08, 0.46, 5), pelle, [0, -0.03, 0.42], [Math.PI / 2 + 0.25, 0, 0]);
    this.barba = pezzo(t, cono(0.31, 1.05, 7), pelo, [0, -0.56, 0.16], [Math.PI + 0.16, 0, 0]);
    pezzo(t, cono(0.38, 1.0, 7), pelo, [0, -0.34, -0.14], [Math.PI - 0.14, 0, 0]);
    this.bocca = pezzo(t, box(0.2, 0.2, 0.05), "#5a0f12", [0, -0.24, 0.35], [0, 0, 0], 0.015);
    this.occhi = [-1, 1].map(s => { const o = pezzo(t, box(0.13, 0.13, 0.03), C.carta, [s * 0.13, 0.07, 0.26], [0, s * 0.25, 0], 0.014); pezzo(o, box(0.055, 0.075, 0.02), nero, [-s * 0.02, 0, 0.02], [0, 0, 0], 0); return o; });
    this.ciglia = [-1, 1].map(s => pezzo(t, box(0.23, 0.07, 0.09), pelo, [s * 0.14, 0.18, 0.28], [0, 0, 0], 0.014));
    const c = this.cappello = new THREE.Group(); c.position.set(0, 0.2, -0.02); t.add(c);
    pezzo(c, cil(0.62, 0.65, 0.06, 10), stoffa);
    pezzo(c, cil(0.24, 0.41, 0.56, 8), stoffa, [0, 0.29, 0]);
    this.punta = new THREE.Group(); this.punta.position.set(0, 0.54, 0); c.add(this.punta);
    pezzo(this.punta, cono(0.25, 0.66, 8), stoffa, [0, 0.3, 0]);
    this.braccia = [-1, 1].map(s => {
      const spalla = new THREE.Group(); spalla.position.set(s * 0.27, 1.45, 0.02); corpo.add(spalla);
      pezzo(spalla, cil(0.11, 0.16, 0.46, 6), stoffa, [0, -0.2, 0]);
      const gomito = new THREE.Group(); gomito.position.set(0, -0.42, 0); spalla.add(gomito);
      pezzo(gomito, cil(0.14, 0.24, 0.42, 6), stoffa, [0, -0.17, 0]);
      const mano = new THREE.Group(); mano.position.set(0, -0.46, 0); gomito.add(mano); pezzo(mano, ico(0.12), pelle);
      return { s, spalla, gomito, mano };
    });
    const b = this.bacchetta = new THREE.Group(); this.braccia[1].mano.add(b); b.rotation.x = Math.PI - 0.5;
    pezzo(b, cil(0.025, 0.045, 0.75, 5), "#7a4020", [0, 0.36, 0]);
    this.apice = pezzo(b, ico(0.07), C.giallo, [0, 0.76, 0]);
    this.posa({});
  }
  posa(p) {
    const q = this.q = { ...POSA, ...p }, r = this.radice, o = Math.sin(q.passo * Math.PI * 2) * q.ampio;
    r.position.set(q.x, q.y + Math.abs(o) * 0.12, q.z); r.rotation.y = q.giro;
    r.scale.set(q.taglia * (1 + q.schiaccia * 0.5), q.taglia * (1 - q.schiaccia), q.taglia * (1 + q.schiaccia * 0.5));
    this.corpo.rotation.set(q.piega, 0, q.storto + o * 0.12);
    this.scarpe.forEach((s, i) => { const f = i ? o : -o; s.position.set((i ? 1 : -1) * 0.2, 0.065 + Math.max(0, f) * 0.2, 0.12 + f * 0.35); s.rotation.x = -Math.max(0, f) * 0.6; });
    this.testa.rotation.set(q.testaX, q.testaY, q.testaZ);
    this.bocca.scale.set(1 + q.bocca * 0.5 + q.larga, 0.12 + q.bocca * 1.3, 1); this.bocca.position.y = -0.2 - q.bocca * 0.1; this.barba.position.y = -0.56 - q.bocca * 0.2;
    this.occhi.forEach(e => { e.scale.set(1 + (q.occhi - 1) * 0.6, Math.max(0.08, q.occhi), 1); });
    this.ciglia.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * q.rabbia * 0.75; e.position.y = 0.2 - q.rabbia * 0.05 + (q.occhi - 1) * 0.09; });
    this.cappello.position.y = 0.2 + q.cappelloY; this.cappello.rotation.y = q.cappelloGiro;
    this.punta.rotation.set(-0.25 - q.piega * 0.5, 0, -0.55 - q.storto * 1.5 + o * 0.3);
    for (const { s, spalla, gomito } of this.braccia) {
      const [alza, apre, piega] = s < 0 ? [q.sAlza, q.sApre, q.sGomito] : [q.dAlza, q.dApre, q.dGomito];
      spalla.rotation.set(-alza - o * s * 0.5, 0, s * apre); gomito.rotation.x = -piega;
    }
    this.bacchetta.rotation.x = Math.PI - 0.5 + q.polso;
    r.updateMatrixWorld(true);
  }
  dove() { return this.apice.getWorldPosition(new THREE.Vector3()); }
}

// ───────── gli oggetti ─────────
export function schermo(righe, { fondo = C.vetro, colore = C.fosforo, corpo = 26 } = {}) {
  return pixel(tela(320, 240, g => {
    g.fillStyle = fondo; g.fillRect(0, 0, 320, 240); g.fillStyle = colore; g.textBaseline = "top"; g.font = `${corpo}px "Departure Mono"`;
    righe.forEach((r, i) => g.fillText(r, 20, 22 + i * corpo * 1.3)); g.fillStyle = "rgba(0,0,0,.2)"; for (let y = 0; y < 240; y += 4) g.fillRect(0, y, 320, 1);
  }));
}
const faccia = (padre, w, h, tex, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(...p); m.rotation.set(...r); padre.add(m); return m; };
export const OGGETTI = {
  computer(scena, righe = [">_"]) {
    const g = new THREE.Group(); scena.add(g);
    pezzo(g, box(1.15, 1.2, 0.9), C.cassa, [0, 0.66, 0]); pezzo(g, box(0.95, 0.08, 0.75), C.cassaScura, [0, 0.03, 0]); pezzo(g, box(0.96, 0.76, 0.05), C.cassaScura, [0, 0.82, 0.45]);
    g.schermo = faccia(g, 0.84, 0.63, schermo(righe), [0, 0.82, 0.482]); pezzo(g, box(0.4, 0.05, 0.03), C.nero, [0.25, 0.27, 0.45], [0, 0, 0], 0); pezzo(g, box(0.07, 0.05, 0.03), C.rosso, [-0.42, 0.27, 0.45], [0, 0, 0], 0);
    g.tinte = [C.cassa, C.cassa, C.cassaScura, C.vetro, "#3b7a4a"]; g.alto = 1.3; return g;
  },
  stampante(scena) {
    const g = new THREE.Group(); scena.add(g);
    pezzo(g, box(1.3, 0.55, 0.95), C.cassa, [0, 0.3, 0]); pezzo(g, box(1.1, 0.14, 0.6), C.cassaScura, [0, 0.62, -0.08]); pezzo(g, box(0.9, 0.05, 0.05), C.nero, [0, 0.36, 0.47], [0, 0, 0], 0);
    pezzo(g, box(0.8, 0.02, 0.6), C.carta, [0, 0.95, -0.3], [1.2, 0, 0]); g.foglio = pezzo(g, box(0.8, 0.02, 0.55), C.carta, [0, 0.3, 0.7], [0.35, 0, 0]); pezzo(g, box(0.09, 0.06, 0.03), C.rosso, [0.5, 0.45, 0.47], [0, 0, 0], 0);
    g.tinte = [C.cassa, C.cassaScura, C.carta, C.carta, C.nero]; g.alto = 0.9; return g;
  },
  telefono(scena, righe = ["ciao"], opz = {}) {
    const g = new THREE.Group(); scena.add(g);
    pezzo(g, box(0.9, 1.7, 0.12), C.nero, [0, 0.9, 0]);
    g.schermo = faccia(g, 0.78, 1.5, pixel(tela(156, 300, c => { c.fillStyle = opz.fondo ?? C.carta; c.fillRect(0, 0, 156, 300); c.fillStyle = opz.colore ?? C.nero; c.font = '22px "Departure Mono"'; c.textBaseline = "top"; righe.forEach((r, i) => c.fillText(r, 10, 24 + i * 32)); })), [0, 0.9, 0.065]);
    g.tinte = [C.nero, C.nero, C.carta, C.blu]; g.alto = 1.75; return g;
  },
  /** Una telecamera di sorveglianza: guarda verso +z, col suo fascio di luce. */
  telecamera(scena) {
    const g = new THREE.Group(); scena.add(g);
    pezzo(g, box(0.46, 0.44, 0.86), C.carta, [0, 0, 0]); pezzo(g, box(0.56, 0.06, 1.06), C.cassaScura, [0, 0.26, 0.06]); pezzo(g, cil(0.19, 0.19, 0.2, 10), C.nero, [0, 0, 0.5], [Math.PI / 2, 0, 0]);
    g.occhio = pezzo(g, cil(0.12, 0.12, 0.05, 10), new THREE.MeshBasicMaterial({ color: C.rosso }), [0, 0, 0.6], [Math.PI / 2, 0, 0], 0); g.spia = pezzo(g, box(0.08, 0.08, 0.05), new THREE.MeshBasicMaterial({ color: C.rosso }), [0.15, 0.14, 0.44], [0, 0, 0], 0);
    const luce = new THREE.ConeGeometry(0.8, 4, 24, 1, true); luce.rotateX(-Math.PI / 2); luce.translate(0, 0, 2.6);
    g.fascio = new THREE.Mesh(luce, new THREE.MeshBasicMaterial({ color: C.rosso, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })); g.add(g.fascio);
    g.tinte = [C.carta, C.cassaScura, C.nero, C.rosso]; g.alto = 0.5; return g;
  },
  server(scena) {
    const g = new THREE.Group(); scena.add(g); pezzo(g, box(1.5, 3.4, 1.1), "#2b2a2e", [0, 1.7, 0]); g.spie = [];
    for (let i = 0; i < 9; i++) { pezzo(g, box(1.3, 0.24, 0.05), "#4a484f", [0, 0.4 + i * 0.34, 0.56], [0, 0, 0], 0.012); for (let k = 0; k < 3; k++) g.spie.push(pezzo(g, box(0.07, 0.07, 0.03), new THREE.MeshBasicMaterial({ color: k ? C.fosforo : C.rosso }), [-0.52 + k * 0.13, 0.4 + i * 0.34, 0.6], [0, 0, 0], 0)); }
    g.tinte = ["#2b2a2e", "#4a484f", "#2b2a2e", C.fosforo, C.rosso]; g.alto = 3.4; return g;
  },
};

// ───────── gli effetti ─────────
const buio = new THREE.Vector3(0, -99, 0);
export class Effetti {
  constructor(scena) { this.scena = scena; this.parete = -1.8; this.corpi = []; this.sbuffi = []; this.saette = []; this.anelli = []; this.scossa = 0; this.lampo = 0; this.lampoTinta = C.carta; this.suoni = []; this.t = 0; }
  suona(che, forza = 1) { this.suoni.push([+(this.tv ?? 0).toFixed(3), che, forza]); }
  /** Un frammento che vola, ruota e rimbalza. */
  lancia(mesh, v, { giro = 9, vita = 9, molla = 0.42, peso = 11, terra = 0.06 } = {}) { this.corpi.push({ m: mesh, v, w: new THREE.Vector3(caso(-giro, giro), caso(-giro, giro), caso(-giro, giro)), vita, molla, peso, terra }); return mesh; }
  spezza(dove, tinte, n = 34, forza = 6, misura = 0.26) {
    for (let i = 0; i < n; i++) {
      const s = misura * caso(0.35, 1.25), geo = i % 3 ? box(s, s * caso(0.25, 1), s * caso(0.4, 1.1)) : new THREE.TetrahedronGeometry(s * 0.7);
      const m = pezzo(this.scena, geo, tinte[i % tinte.length], [dove.x + caso(-0.4, 0.4), dove.y + caso(-0.4, 0.4), dove.z + caso(-0.3, 0.3)], [caso(0, 6), caso(0, 6), 0], 0.018);
      const a = caso(0, Math.PI * 2), su = caso(0.25, 1.15); this.lancia(m, new THREE.Vector3(Math.cos(a) * forza * caso(0.3, 0.9), su * forza * 1.15, Math.sin(a) * forza * 0.55 + forza * 0.35));
    }
  }
  scintille(dove, n = 24, forza = 4, tinte = [C.giallo, C.carta, C.rosso, C.blu]) {
    for (let i = 0; i < n; i++) {
      const m = pezzo(this.scena, new THREE.OctahedronGeometry(caso(0.03, 0.085)), new THREE.MeshBasicMaterial({ color: tinte[i % tinte.length] }), [dove.x, dove.y, dove.z], [0, 0, 0], 0);
      const u = new THREE.Vector3(caso(-1, 1), caso(-0.6, 1.2), caso(-0.7, 1)).normalize().multiplyScalar(forza * caso(0.4, 1.2)); this.lancia(m, u, { vita: caso(0.3, 0.9), peso: 5, giro: 14 });
    }
  }
  sbuffo(dove, r, tinta0, tinta1, vita, v = new THREE.Vector3()) { this.sbuffi.push({ m: pezzo(this.scena, ico(1, 1), new THREE.MeshBasicMaterial({ color: tinta0 }), [dove.x, dove.y, dove.z], [caso(0, 6), caso(0, 6), 0], 0), r, a: new THREE.Color(tinta0), b: new THREE.Color(tinta1), vita, eta: 0, v }); }
  esplode(dove, forza = 1, tinte = null) {
    this.lampo = Math.max(this.lampo, 0.9 * Math.min(1, forza)); this.lampoTinta = C.carta; this.scossa = Math.max(this.scossa, 0.34 * forza); this.suona("botto", forza);
    this.sbuffo(dove, 1.5 * forza, C.carta, C.giallo, 0.16);
    for (let i = 0; i < 16; i++) { const u = new THREE.Vector3(caso(-1, 1), caso(-0.5, 1.2), caso(-0.6, 0.8)).normalize(); this.sbuffo(dove.clone().addScaledVector(u, 0.4 * forza), forza * caso(0.35, 0.8), i % 3 ? C.giallo : C.arancio, i % 2 ? C.rosso : C.fumo, caso(0.4, 1.0), u.multiplyScalar(3 * forza)); }
    for (let i = 0; i < 9; i++) this.sbuffo(dove.clone().add(new THREE.Vector3(caso(-0.6, 0.6), caso(0, 0.8), caso(-0.6, 0))), forza * caso(0.3, 0.6), C.fumo, "#6d665a", caso(0.9, 1.8), new THREE.Vector3(caso(-0.5, 0.5), caso(1, 2.2), 0));
    this.onda(dove, 4.4 * forza); this.scintille(dove, 26, 8 * forza); if (tinte) this.spezza(dove, tinte, Math.round(38 * Math.min(1.6, forza)), 6.5 * Math.sqrt(forza));
  }
  onda(dove, r, tinta0 = C.carta, vita = 0.42) { const m = pezzo(this.scena, new THREE.TorusGeometry(1, 0.05, 4, 28), new THREE.MeshBasicMaterial({ color: tinta0 }), [dove.x, dove.y, dove.z], [0, 0, 0], 0); this.anelli.push({ m, r, vita, eta: 0 }); }
  /** Una saetta spezzata fra due punti; dura pochi fotogrammi e si richiama a ogni passo per farla tremare. */
  saetta(a, b, { tinta0 = C.carta, alone = C.blu, grossa = 0.05, storta = 0.35, vita = 0.05, rami = 2 } = {}) {
    const g = new THREE.Group(); this.scena.add(g); this.saette.push({ g, vita });
    const tira = (p, q, n, s, gr) => {
      let prima = p.clone(); const fuori = [prima];
      for (let i = 1; i <= n; i++) { const c = p.clone().lerp(q, i / n); if (i < n) c.add(new THREE.Vector3(caso(-s, s), caso(-s, s), caso(-s, s) * 0.4)); fuori.push(c); }
      for (let i = 1; i < fuori.length; i++) for (const [mat, k] of [[tinta0, 1], [alone, 2.3]]) {
        const l = fuori[i - 1].distanceTo(fuori[i]), m = new THREE.Mesh(cil(gr * k, gr * k, l, 5), new THREE.MeshBasicMaterial({ color: mat, side: k > 1 ? THREE.BackSide : THREE.FrontSide }));
        m.position.copy(fuori[i - 1]).lerp(fuori[i], 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fuori[i].clone().sub(fuori[i - 1]).normalize()); g.add(m);
      }
      return fuori;
    };
    const tronco = tira(a, b, 7, storta, grossa);
    for (let i = 0; i < rami; i++) { const p = tronco[2 + Math.floor(caso(0, 4))]; tira(p, p.clone().add(new THREE.Vector3(caso(-1, 1), caso(-0.8, 1), caso(-0.3, 0.6))), 3, storta * 0.6, grossa * 0.5); }
  }
  /** Via tutto quello che vola: serve quando si stacca su un'altra scena. */
  pulisci() { for (const c of [...this.corpi, ...this.sbuffi, ...this.anelli]) this.scena.remove(c.m); for (const s of this.saette) this.scena.remove(s.g); this.corpi = []; this.sbuffi = []; this.anelli = []; this.saette = []; }
  passo(dt) {
    this.t += dt; this.scossa *= Math.exp(-5.5 * dt); this.lampo = Math.max(0, this.lampo - dt * 7);
    this.corpi = this.corpi.filter(c => {
      c.vita -= dt; if (c.vita <= 0) { this.scena.remove(c.m); return false; }
      c.v.y -= c.peso * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
      if (c.m.position.y < c.terra && c.v.y < 0) { c.m.position.y = c.terra; c.v.y *= -c.molla; c.v.x *= 0.7; c.v.z *= 0.7; c.w.multiplyScalar(0.55); }
      if (c.m.position.z < this.parete && c.v.z < 0) { c.m.position.z = this.parete; c.v.z *= -0.4; }   // la parete di fondo
      if (c.vita < 0.25) c.m.scale.setScalar(Math.max(0.01, c.vita * 4)); return true;
    });
    this.sbuffi = this.sbuffi.filter(s => { s.eta += dt; const k = s.eta / s.vita; if (k >= 1) { this.scena.remove(s.m); return false; } s.m.position.addScaledVector(s.v, dt); s.v.multiplyScalar(1 - 2.5 * dt); s.m.scale.setScalar(Math.max(0.01, s.r * curve.scatto(Math.min(1, k * 2.4)) * (k > 0.45 ? 1 - ((k - 0.45) / 0.55) ** 2 : 1))); s.m.material.color.copy(s.a).lerp(s.b, Math.min(1, k * 1.8)); s.m.rotation.z += dt; return true; });
    this.anelli = this.anelli.filter(a => { a.eta += dt; const k = a.eta / a.vita; if (k >= 1) { this.scena.remove(a.m); return false; } a.m.scale.set(a.r * curve.scatto(k), a.r * curve.scatto(k), 1 - k); return true; });
    this.saette = this.saette.filter(s => { s.vita -= dt; if (s.vita <= 0) { this.scena.remove(s.g); return false; } return true; });
  }
}
export const lontano = buio;
