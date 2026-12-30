// Le scene della procedura guidata: chi siamo, che cosa facciamo, un mondo per ogni progetto, la mailing list.
// Attori e oggetti vengono dai reel (social/anima, solo in lettura). Ogni atto è (gruppo, {largo, w, fx}) → passo(t, dt, stato).
import { C, OGGETTI, THREE, pezzo, pixel, tela, via } from "../social/anima/teatro.js";
import { V, batte, box, cil, ciglio, cono, luce, mago, muso, piatto, stelle, tastiera, trema } from "../social/anima/attrezzi.js";
import { agente, ciarla, fascio, fumetto, scritta, stellona, teatro, uno } from "../social/anima/parterre-cose.js";
import teo from "../social/anima/avatar/teo.jpg";
import katia from "../social/anima/avatar/katia.jpg";
import gineprino from "../social/anima/avatar/gineprino.jpg";
import { ATTI, LEGNO, attorno, chiacchiera, luna, notte, palco, salta } from "./scene.js";

const FOTO = {};
/** Gli avatar veri del forum, da caricare prima di montare Parterre. */
export const pronta = () => Promise.all(Object.entries({ teo, katia, gineprino }).map(async ([k, src]) => { const f = await new THREE.TextureLoader().loadAsync(src); f.colorSpace = THREE.SRGBColorSpace; FOTO[k] = f; }));

const giro = (t, n) => ((t % n) + n) % n;
const urla = (t, i = 0) => ({ sAlza: 2.6 + trema(t + i, 12, 0.35), dAlza: 2.6 - trema(t + i, 12, 0.35), sApre: 0.35, dApre: 0.35, bocca: 0.7 + trema(t + i, 14, 0.25), occhi: 1.4, rabbia: -0.3, cappelloY: Math.max(0, trema(t + i, 12, 0.14)) });
/** Vero una volta sola, nel fotogramma in cui il giro di n secondi passa per l'istante a. */
const scatta = (t, dt, n, a) => dt > 0 && giro(t, n) >= a && giro(t, n) - dt < a;

// ───────── chi siamo: uno da solo col computer che gli dà ragione, poi arrivano gli altri ─────────
function soli(g, { fx }) {
  const N = 9, m = mago(g, "blu"), altri = [["strega", -2.0, -1.0, -1], ["rosso", 1.95, 0.35, 1], ["grosso", 1.0, -1.9, 1]].map(([c, x, z, l]) => ({ m: mago(g, c), x, z, l }));
  const pc = OGGETTI.computer(g, [""]), facce = [muso("aperti", "chiusa"), muso("aperti", "aperta"), muso("cuori", "chiusa"), muso("chiusi", "chiusa")]; pezzo(g, box(1.3, 0.7, 1), LEGNO, [0.75, 0.35, 0]); pc.position.set(0.75, 0.7, 0); pc.scale.setScalar(0.92); pc.rotation.y = -0.75;
  const f = fumetto(g, "Hai ragione!", { l: 1.5, a: 0.46, corpo: 50, coda: -1 }); f.position.set(1.25, 2.75, 0.1);
  return (t, dt) => {
    const q = giro(t, N), arriva = via(q, [[2.6, 0], [3.1, 1, "oltre"], [8.5, 1], [8.9, 0, "carica"]]), insieme = q > 3 && q < 8.6;
    m.posa(insieme ? { x: -0.55, z: 0.1, y: salta(t, 0, 0.25), taglia: 0.92, giro: 0.1, ...urla(t) } : { x: -0.55, z: 0.1, taglia: 0.92, giro: 0.85, ...batte(t), testaZ: trema(t, 1.6, 0.06), occhi: 1.3 * ciglio(t), rabbia: 0.1, bocca: 0.05 });
    altri.forEach(({ m: a, x, z, l }, i) => { a.radice.visible = arriva > 0.02; a.posa({ x: x + l * (1 - arriva) * 6, z, y: salta(t, i + 1, 0.22), taglia: 0.86, giro: -l * 0.4, ...urla(t, i + 1) }); });
    f.visible = !insieme && q < 2.7; f.rotation.z = trema(t, 3, 0.04); pc.schermo.material.map = facce[insieme ? 3 : Math.floor(t * 6) % 9 === 8 ? 2 : Math.floor(t * 6) % 2]; pc.rotation.z = insieme ? trema(t, 30, 0.02) : 0;
    if (scatta(t, dt, N, 3.05)) for (const { x, z } of altri) fx.scintille(g.localToWorld(V(x, 1.4, z + 0.5)), 16, 4);
  };
}

// ───────── Sbobina: la voce entra nel registratore, il nastro diventa pagina ─────────
const RIGHE = ["00:42", "Sul budget, allora,", "noi avevamo detto", "18.500 euro, no?", "Però ecco Marta mi", "ha scritto ieri sera", "e mi dice che la sala", "costa 2.300 e non", "1.900, quindi siamo", "fuori di 400 euro,", "cioè non è tantissimo", "però insomma, va detto", "al cliente prima,", "non dopo, perché dopo", "è un casino."];
const foglio = () => pixel(tela(420, 690, c => { c.fillStyle = C.carta; c.fillRect(0, 0, 420, 690); c.textBaseline = "top"; RIGHE.forEach((r, i) => { c.fillStyle = i ? C.nero : "#d93a78"; c.font = `${i ? 29 : 36}px "Departure Mono"`; c.fillText(r, 20, 26 + i * 43); }); }));
function bobina(padre, x, y, z, r) {
  const g = new THREE.Group(); padre.add(g); g.position.set(x, y, z); const nastro = pezzo(g, cil(1, 1, 0.1, 26), "#5a2f1a", [0, 0, 0], [Math.PI / 2, 0, 0], 0); pezzo(g, cil(r, r, 0.05, 26), "#d7dbe0", [0, 0, 0.08], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; pezzo(g, cil(r * 0.27, r * 0.27, 0.03, 14), "#5a2f1a", [Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, 0.11], [Math.PI / 2, 0, 0], 0.012); } pezzo(g, cil(r * 0.17, r * 0.17, 0.12, 6), C.rosso, [0, 0, 0.12], [Math.PI / 2, 0, 0]);
  return { g, piena: k => nastro.scale.set(r * k, 1, r * k) };
}
function sbobina(g, { fx }) {
  const N = 10, parla = mago(g, "grosso"), legge = mago(g, "blu"), reg = new THREE.Group(); g.add(reg); reg.position.set(-0.3, 0.55, -0.4);
  pezzo(g, box(2.4, 0.55, 1.1), LEGNO, [-0.3, 0.27, -0.4]); pezzo(reg, box(2.2, 2.35, 0.7), C.cassa, [0, 1.18, 0]); pezzo(reg, box(2.02, 1.24, 0.05), "#3a3630", [0, 1.62, 0.36], [0, 0, 0], 0);
  const a = bobina(reg, -0.52, 1.66, 0.42, 0.5), b = bobina(reg, 0.52, 1.66, 0.42, 0.5), lanc = [-0.62, 0.02].map(x => { pezzo(reg, box(0.56, 0.36, 0.05), C.carta, [x, 0.7, 0.37]); const p = new THREE.Group(); p.position.set(x, 0.56, 0.41); reg.add(p); pezzo(p, box(0.03, 0.27, 0.02), C.rosso, [0, 0.14, 0], [0, 0, 0], 0); return p; });
  for (let i = 0; i < 4; i++) pezzo(reg, box(0.3, 0.17, 0.12), i === 3 ? C.rosso : C.cassaScura, [-0.72 + i * 0.36, 0.26, 0.38]); const spia = pezzo(reg, new THREE.IcosahedronGeometry(0.09), luce(C.rosso), [0.72, 0.7, 0.4]);
  // il microfono di chi parla
  pezzo(g, cil(0.035, 0.035, 1.45, 6), "#8b8f98", [-1.55, 0.72, 0.7]); pezzo(g, cil(0.26, 0.3, 0.08, 12), C.nero, [-1.55, 0.04, 0.7]); pezzo(g, cil(0.13, 0.11, 0.32, 8), "#4a484f", [-1.58, 1.52, 0.68], [0.3, 0, 0.5]); pezzo(g, new THREE.IcosahedronGeometry(0.17, 1), "#8b8f98", [-1.68, 1.7, 0.72]);
  // la stampante, con la pagina che sale
  const X = 1.72, st = new THREE.Group(); g.add(st); st.position.set(X, 0, 0.25); pezzo(st, box(1.75, 0.8, 1.1), LEGNO, [0, 0.4, 0]); pezzo(st, box(1.6, 0.5, 0.42), C.cassa, [0, 1.05, 0.26]); pezzo(st, box(1.6, 0.42, 0.36), C.cassa, [0, 1.0, -0.3]); pezzo(st, box(1.34, 0.05, 0.12), C.nero, [0, 1.29, 0.04], [0, 0, 0], 0); pezzo(st, box(0.1, 0.07, 0.03), C.fosforo, [0.6, 1.12, 0.48], [0, 0, 0], 0);
  const testo = foglio(), carta = new THREE.Group(); st.add(carta); pezzo(carta, box(1.3, 2.14, 0.02), C.carta, [0, 0, 0], [0, 0, 0], 0.022); piatto(carta, 1.28, 2.1, testo, [0, 0, 0.015]);
  // il nastro che scappa dalla bobina e si infila nella stampante
  const NN = 13, nastro = Array.from({ length: NN }, () => pezzo(g, box(1, 0.13, 0.025), "#5a2f1a", [0, 0, 0], [0, 0, 0], 0.012)), P = Array.from({ length: NN + 1 }, () => V(0, 0, 0)), onde = [0, 1, 2].map(() => pezzo(g, new THREE.TorusGeometry(1, 0.05, 4, 20, 1.5), luce(C.carta), [0, 0, 0], [0, 0, 0], 0));
  return (t, dt) => {
    const q = giro(t, N), su = via(q, [[0, 0], [7.2, 1, "piana"]]), strappa = q > 7.6 ? (q - 7.6) / 2.4 : 0, voce = chiacchiera(t), k = giro(t, N) / N;
    a.g.rotation.z = -t * 5.5; b.g.rotation.z = -t * 5.5; a.piena(0.92 - k * 0.45); b.piena(0.5 + k * 0.42); lanc.forEach((p, i) => { p.rotation.z = 0.7 - voce * 1.3 + trema(t + i, 17, 0.12); }); spia.visible = t % 1 < 0.6; reg.rotation.z = trema(t, 23, 0.008);
    parla.posa({ x: -2.2, z: 0.25, taglia: 0.82, giro: 0.75, piega: 0.1, bocca: voce * 1.2, testaZ: Math.sin(t * 2.1) * 0.12, occhi: 1.3 * ciglio(t), rabbia: -0.2, sAlza: 1.2 + trema(t, 5, 0.4), sApre: 0.5, sGomito: 0.8, dAlza: 1.0 + trema(t, 6, 0.4), dApre: 0.3, dGomito: 0.8 });
    onde.forEach((o, i) => { const e = giro(t * 1.4 + i / 3, 1); o.position.set(-1.62, 1.75, 0.75); o.rotation.z = -0.75; o.scale.setScalar(0.25 + e * 0.75); o.visible = voce > 0.2; o.material.color.set(e > 0.75 ? "#f2a3c1" : C.carta); });
    if (!strappa) { carta.position.set(trema(t, 40, 0.008), 0.15 + su * 2.15, 0.04); carta.rotation.set(0, 0, 0); } else { const e = Math.min(1, strappa * 1.3); carta.position.set(e * 0.5, 2.3 + Math.sin(e * 2.2) * 0.9, 0.05 + e * 3.2); carta.rotation.set(-e * 0.5, 0, trema(t, 9, 0.12) * e - e * 0.2); } carta.visible = strappa < 0.75;
    legge.posa({ x: 2.6, z: -0.6, taglia: 0.88, giro: -0.55, occhi: 1.6 * ciglio(t + 1), rabbia: -0.6, bocca: strappa ? 0.9 : 0.25, testaX: strappa ? -0.2 : 0.05, sAlza: strappa ? 2.7 : 1.1 + su * 1.0, sApre: -0.1, sGomito: 0.3, dAlza: strappa ? 2.6 : 0.5, y: strappa ? salta(t, 0, 0.25) : 0 });
    const da = V(0.6, 1.95, 0.15), al = V(X - 0.8, 1.08, 0.5); P.forEach((p, i) => { const s = i / NN; p.lerpVectors(da, al, s); p.y += Math.sin(s * Math.PI) * 0.3 + Math.sin(s * 9 - t * 7) * 0.12 * Math.sin(s * Math.PI); p.z += Math.sin(s * Math.PI) * 0.4; }); nastro.forEach((m, i) => { const p = P[i], r = P[i + 1], d = r.clone().sub(p); m.scale.x = d.length() * 1.08; m.position.copy(p).addScaledVector(d, 0.5); m.rotation.set(0, -Math.atan2(d.z, d.x), Math.asin(d.y / d.length())); });
    if (scatta(t, dt, N, 7.62)) fx.scintille(g.localToWorld(V(X, 1.6, 0.8)), 26, 5);
  };
}

// ───────── Celestiale: tutte le televisioni cambiano canale nello stesso secondo ─────────
const T8 = ["#000000", "#ff2b2b", "#2bff4a", "#ffee2b", "#2b55ff", "#ff2bee", "#2beeff", "#ffffff"];
const CANALI = [["101", "CONTROCULTURA", "#ff2b2b"], ["103", "TEATRO", "#ff2bee"], ["105", "POSSE E PUNK", "#2bff4a"], ["107", "ELETTRONICA", "#2beeff"]];
/** Che cosa passa in TV: una pagina di Televideo, le barre, chi balla, un'onda, la neve. Tutto disegnato a quadretti. */
function programma(c, che, canale, t) {
  const [n, nome, tinta] = CANALI[canale]; c.fillStyle = "#000"; c.fillRect(0, 0, 160, 120); c.textBaseline = "top"; c.textAlign = "left"; const f = Math.floor(t * 8);
  if (che === "neve") { for (let i = 0; i < 700; i++) { const s = (i * 7919 + f * 104729) % 19200; c.fillStyle = i % 3 ? "#d8d8d8" : "#555"; c.fillRect(s % 160, Math.floor(s / 160), 3, 2); } }
  else if (che === "pagina") { c.fillStyle = "#2b55ff"; c.fillRect(0, 0, 160, 18); c.fillStyle = "#ffee2b"; c.font = '14px "Departure Mono"'; c.fillText("Celestiale", 6, 2); c.fillStyle = "#fff"; c.fillText(n, 130, 2); c.fillStyle = tinta; c.font = '18px "Departure Mono"'; c.fillText(nome, 6, 26); for (let i = 0; i < 6; i++) { c.fillStyle = T8[(i + canale) % 7 + 1]; c.fillRect(6, 54 + i * 10, 18, 5); c.fillStyle = "#fff"; c.fillRect(30, 54 + i * 10, 60 + (i * 37 + canale * 23) % 62, 5); } }
  else if (che === "barre") { T8.slice().reverse().forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 20, 0, 20, 84); }); c.fillStyle = tinta; c.fillRect(0, 84, 160, 36); c.fillStyle = "#000"; c.font = '26px "Departure Mono"'; c.fillText(n, 8, 90); }
  else if (che === "ballo") { c.fillStyle = tinta; c.fillRect(0, 0, 160, 120); c.fillStyle = "#000"; for (let i = 0; i < 5; i++) { const x = 8 + i * 31, y = 44 + ((f + i) % 2) * 10; c.fillRect(x + 5, y - 14, 12, 12); c.fillRect(x + 3, y, 16, 80); c.fillRect((f + i) % 3 ? x - 4 : x + 18, y - 16, 6, 24); } c.fillRect(0, 108, 160, 12); }
  else { c.strokeStyle = tinta; c.lineWidth = 5; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= 160; x += 8) c.lineTo(x, 60 + Math.sin(x * 0.06 + t * (4 + k) + k) * (14 + k * 14)); c.stroke(); } }
}
function televisore(padre, [x, y, z], s, tinta, giroY = 0) {
  const g = new THREE.Group(); padre.add(g); g.position.set(x, y, z); g.rotation.y = giroY; g.scale.setScalar(s); pezzo(g, box(1.3, 1.0, 0.8), tinta, [0, 0.5, 0]); pezzo(g, box(0.98, 0.78, 0.05), C.nero, [-0.1, 0.51, 0.4], [0, 0, 0], 0); g.vetro = piatto(g, 0.9, 0.68, null, [-0.1, 0.51, 0.435]); for (let i = 0; i < 2; i++) pezzo(g, cil(0.065, 0.065, 0.08, 8), C.carta, [0.52, 0.74 - i * 0.2, 0.42], [Math.PI / 2, 0, 0], 0.014); for (let i = 0; i < 3; i++) pezzo(g, box(0.15, 0.025, 0.02), C.nero, [0.52, 0.36 - i * 0.07, 0.41], [0, 0, 0], 0); return g;
}
function celestiale(g, { fx, largo }) {
  const N = 3.2, tinte = ["#ddd3bb", "#8f2f2a", "#4b5f78", "#b98a2f", "#5a5a68", "#7a4020"], che = ["pagina", "barre", "ballo", "onda"], tele = che.map(() => { const c = document.createElement("canvas"); c.width = 160; c.height = 120; return { k: c.getContext("2d"), tex: pixel(c) }; });
  // la grande, vuota: dentro ci va in onda un mago
  const G = new THREE.Group(); g.add(G); G.position.set(0, 0.95, -0.2); const L = "#a8592f"; pezzo(G, box(3.1, 0.3, 1.3), L, [0, 0.15, 0]); pezzo(G, box(3.1, 0.26, 1.3), L, [0, 2.55, 0]); pezzo(G, box(0.26, 2.2, 1.3), L, [-1.42, 1.36, 0]); pezzo(G, box(0.72, 2.2, 1.3), L, [1.19, 1.36, 0]); for (const [w, h, x, y] of [[2.12, 0.09, -0.24, 0.34], [2.12, 0.09, -0.24, 2.38]]) pezzo(G, box(w, h, 0.1), C.nero, [x, y, 0.64], [0, 0, 0], 0); for (const x of [-1.26, 0.79]) pezzo(G, box(0.09, 2.1, 0.1), C.nero, [x, 1.36, 0.64], [0, 0, 0], 0);
  const fondo = pezzo(G, box(2.3, 2.3, 0.05), luce("#ff2b2b"), [-0.24, 1.36, -0.6], [0, 0, 0], 0), manopola = [2.0, 1.45].map(y => { const m = pezzo(G, cil(0.2, 0.2, 0.14, 10), C.carta, [1.2, y, 0.7], [Math.PI / 2, 0, 0]); pezzo(m, box(0.05, 0.03, 0.3), C.nero, [0, 0.08, 0], [0, 0, 0], 0); return m; }); for (let i = 0; i < 5; i++) pezzo(G, box(0.44, 0.045, 0.02), C.nero, [1.2, 1.0 - i * 0.12, 0.66], [0, 0, 0], 0);
  const neve = piatto(G, 2.1, 2.05, tele[0].tex, [-0.24, 1.36, 0.6]), etichetta = new THREE.Group(); G.add(etichetta); etichetta.position.set(-0.24, 0.6, 0.72); const cartelli = CANALI.map(([n, nome, k]) => piatto(etichetta, 1.96, 0.3, scritta(`${n} ${nome}`, { l: 392, a: 60, corpo: 34, fondo: "#000", colore: k, font: '%px "Departure Mono"' }), [0, 0, 0]));
  const attori = ["strega", "rosso", "grosso", "blu"].map(c => mago(G, c)); pezzo(g, box(3.0, 0.95, 1.5), "#33261f", [0, 0.47, -0.05]);
  // attorno, tutte le altre
  const P = [[-2.3, 0, 0.35, 1.0, 0.35], [2.35, 0, 0.35, 1.05, -0.35], [-2.35, 1.05, 0.1, 0.92, 0.3], [2.4, 1.1, 0.1, 0.86, -0.3], [-2.25, 2.02, 0, 0.8, 0.25], [2.3, 2.0, 0, 0.98, -0.25], [-0.82, 0, 0.95, 0.72, 0.12], [0.5, 0, 1.0, 0.8, -0.1], ...(largo ? [[3.75, 0, -0.3, 1.15, -0.5], [3.75, 1.2, -0.4, 1.0, -0.45], [-3.7, 0, -0.3, 1.1, 0.5], [-3.7, 1.15, -0.4, 0.95, 0.45], [3.7, 2.25, -0.5, 0.8, -0.4]] : [])], tv = P.map(([x, y, z, s, r], i) => televisore(g, [x, y, z], s, tinte[i % 6], r));
  const ant = new THREE.Group(); g.add(ant); ant.position.set(-0.5, 3.6, -0.3); for (const s of [-1, 1]) { pezzo(ant, cil(0.025, 0.035, 1.3, 5), "#c9ced6", [s * 0.36, 0.55, 0], [0, 0, -s * 0.58]); pezzo(ant, new THREE.IcosahedronGeometry(0.08), C.giallo, [s * 0.72, 1.1, 0]); } pezzo(ant, box(0.4, 0.14, 0.3), C.nero, [0, 0.05, 0]); let prima = -1;
  return (t, dt) => {
    const q = giro(t, N), i = Math.floor(giro(t, N * 4) / N), rumore = q < 0.28, f = Math.floor(t * 8);
    if (f !== prima) { prima = f; tele.forEach(({ k, tex }, j) => { programma(k, rumore ? "neve" : che[(j + i) % 4], i, t); tex.needsUpdate = true; }); tv.forEach((v, j) => { v.vetro.material.map = tele[j % 4].tex; v.vetro.material.needsUpdate = true; }); }
    neve.visible = rumore; fondo.material.color.set(CANALI[i][2]).multiplyScalar(0.8); cartelli.forEach((c, j) => { c.visible = j === i; }); manopola[0].rotation.y = i * Math.PI / 2 + via(q, [[0, -Math.PI / 2], [0.2, 0, "scatto"]]); ant.rotation.z = trema(t, rumore ? 40 : 2, 0.06);
    attori.forEach((m, j) => { m.radice.visible = j === i; if (j !== i) return; const base = { x: -0.24, z: -0.05, y: -0.62, taglia: j === 2 ? 0.92 : 1.05, occhi: 1.35 * ciglio(t), bocca: chiacchiera(t, j) };
      m.posa(j === 1 ? { ...base, ...urla(t), sApre: 0.1, dApre: 0.1, y: -0.62, taglia: 1.05 } : j === 2 ? { ...base, y: -0.62 + salta(t, 0, 0.14), testaZ: trema(t, 9, 0.3), sAlza: 1.7, dAlza: 1.3, sGomito: 1, dGomito: 1.2, rabbia: 0.9, bocca: 1 } : { ...base, giro: Math.sin(t) * 0.3, testaZ: Math.sin(t * 2) * 0.12, sAlza: 1.4 + trema(t, 4, 0.4), sGomito: 1.1, dAlza: 0.9, dGomito: 0.9 }); });
    if (scatta(t, dt, N, 0.02)) { for (const s of [-1, 1]) fx.scintille(g.localToWorld(V(-0.5 + s * 0.72, 4.7, -0.3)), 10, 3); fx.onda(g.localToWorld(V(-0.5, 4.6, -0.3)), 1.7, CANALI[i][2], 0.7); }
  };
}

// ───────── Parterre: gli agenti chiacchierano sul palco, il mago preme il pulsante giallo ─────────
function parterre(g, { fx }) {
  const N = 9, casa = teatro(g, "#20306e", false), m = mago(g, "blu"), attori = [["teo", "#9b6bd8", -1.75], ["katia", "#8fc9c0", -0.3], ["gineprino", "#f0b95a", 1.15]].map(([k, tinta, x], i) => ({ a: agente(g, null, { tinta, faccia: FOTO[k] }), x, z: i === 1 ? -2.0 : -1.5 }));
  const detti = [["bla bla", -1.75, 1], ["ma dai!", -0.3, 1], ["bla", 1.2, -1]].map(([s, x, c]) => { const f = fumetto(g, s, { l: s.length > 4 ? 1.15 : 0.8, a: 0.44, corpo: 58, coda: c }); f.position.set(x + 0.2, 2.75, -1.1); return f; }), mio = fumetto(g, "Posso dire una cosa?", { l: 2.15, a: 0.46, corpo: 46, fondo: C.giallo, coda: 1 }); mio.position.set(0.75, 2.9, 1.15);
  const col = new THREE.Group(); g.add(col); col.position.set(0.95, 0, 0.75); pezzo(col, cil(0.34, 0.42, 0.72, 10), C.nero, [0, 0.36, 0]); const tasto = pezzo(col, cil(0.4, 0.4, 0.2, 18), C.giallo, [0, 0.82, 0]); pezzo(col, cil(0.5, 0.5, 0.08, 18), "#7a6200", [0, 0.72, 0]);
  const luci = attori.map(({ x, z }) => fascio(g, x, z, 0.95, 7, 0.13)), occhio = fascio(g, 1.95, 0.1, 1.0, 8, 0.1, "#ffe98a");
  return (t, dt) => {
    const q = giro(t, N), premi = q > 3.4 && q < 3.75, parla = q > 3.6 && q < 8.4;
    casa.lumi.forEach((l, i) => { l.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(t * 6 - i * 0.8))); });
    attori.forEach(({ a, x, z }, i) => a.posa({ x, z, y: parla ? 0 : salta(t * 0.8, i, 0.12), taglia: 0.98, ...(parla ? { giro: 0.45 - i * 0.12, bocca: 0.05, rabbia: i === 1 ? 0.7 : -0.7, storto: trema(t + i, 2, 0.03) } : { giro: [0.35, 0, -0.35][i], ...ciarla(t, i) }) }));
    detti.forEach((f, i) => { f.visible = !parla && Math.sin(t * 3.1 + i * 2.1) > -0.2; f.rotation.z = trema(t + i, 5, 0.06); f.position.y = 2.72 + (i % 2) * 0.24; }); luci.forEach(l => { l.visible = !parla; }); occhio.visible = parla; mio.visible = parla; mio.rotation.z = trema(t, 3, 0.03);
    tasto.position.y = premi ? 0.74 : 0.82; tasto.material.color.set(parla ? "#fff3a8" : C.giallo);
    m.posa(parla ? { x: 1.95, z: 0.4, taglia: 0.92, giro: -0.35, sAlza: 1.5 + trema(t, 5, 0.3), sApre: 0.3, sGomito: 0.6, dAlza: 2.5 + trema(t, 6, 0.2), dApre: 0.15, bocca: chiacchiera(t) * 1.2, occhi: 1.5 * ciglio(t), rabbia: -0.5, testaZ: Math.sin(t * 2) * 0.1 } : { x: 1.95, z: 0.4, taglia: 0.92, giro: -0.75, piega: premi ? 0.25 : 0.08, sAlza: premi ? 0.95 : 1.35 + trema(t, 9, 0.12), sApre: 0.1, sGomito: 0.15, dAlza: 0.4, bocca: 0.15, occhi: 1.5 * ciglio(t), rabbia: -0.8, y: premi ? 0 : salta(t, 0, 0.05) });
    if (scatta(t, dt, N, 3.45)) { fx.onda(g.localToWorld(V(0.95, 0.95, 0.9)), 2.2, C.giallo, 0.6); fx.scintille(g.localToWorld(V(0.95, 1.1, 0.9)), 26, 5, [C.giallo, C.carta]); }
  };
}

// ───────── Arturo: il computer non si ricorda chi sei, il mago gli ridà la memoria ─────────
const BOOTE = [[-0.24, 1.32], [0.13, 1.17], [-0.62, 0.95], [0.02, 0.72], [-0.2, 0.52], [0, 0], [-0.42, -0.4], [0.38, -0.06]], FILI = [[5, 3], [3, 1], [1, 0], [0, 2], [2, 4], [4, 5], [5, 6], [5, 7]];
function schedario(padre, x, z, tinta, n = 4) {
  const g = new THREE.Group(), cassetti = []; padre.add(g); g.position.set(x, 0, z); g.rotation.y = -0.28; pezzo(g, box(1.02, n * 0.62 + 0.1, 0.9), tinta, [0, (n * 0.62 + 0.1) / 2, 0]);
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); g.add(c); c.position.set(0, 0.36 + i * 0.62, 0); pezzo(c, box(0.88, 0.52, 0.08), tinta, [0, 0, 0.48]); pezzo(c, box(0.3, 0.07, 0.07), C.nero, [0, 0.08, 0.55], [0, 0, 0], 0); pezzo(c, box(0.34, 0.13, 0.02), C.carta, [0, -0.1, 0.53], [0, 0, 0], 0); pezzo(c, box(0.78, 0.36, 0.8), "#26384f", [0, -0.04, 0.02], [0, 0, 0], 0); for (let k = 0; k < 6; k++) pezzo(c, box(0.68, 0.4, 0.035), [C.giallo, C.carta, "#ffb27a", C.carta, "#9fd0ff", C.carta][k], [0, 0.06 + (k % 2) * 0.03, 0.32 - k * 0.12], [0, 0, 0], 0.01); cassetti.push(c); } return cassetti;
}
function arturo(g, { fx }) {
  const N = 9, cielo = new THREE.Group(); g.add(cielo); cielo.position.set(-0.75, 3.35, -3); cielo.scale.setScalar(1.3);
  const riga = (a, b, r, c) => { const d = V(b[0] - a[0], b[1] - a[1]), m = pezzo(cielo, cil(r, r, d.length(), 5), luce(c), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [0, 0, 0], 0); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }; FILI.forEach(([a, b]) => riga(BOOTE[a], BOOTE[b], 0.022, C.bluScuro)); BOOTE.forEach(([x, y], i) => i !== 5 && pezzo(cielo, new THREE.IcosahedronGeometry(0.06), C.carta, [x, y, 0.02])); const stella = stellona(cielo, 0.3, C.arancio); stella.position.set(0, 0, 0.05);
  for (let i = 0; i < 5; i++) { const m = pezzo(g, new THREE.TorusGeometry(3.5 + i * 2.1, 0.018, 4, 60), luce("#8fc2ee"), [6.5, 7.5, -4.4], [0, 0, 0], 0); m.scale.y = 0.9; }
  const pc = uno(g, { tinta: C.cassa }), facce = { vuoto: pixel(tela(160, 120, c => { c.fillStyle = C.vetro; c.fillRect(0, 0, 160, 120); c.fillStyle = C.fosforo; c.font = '92px "Departure Mono"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 82, 62); })), carica: muso("chiusi", "aperta"), felice: muso("cuori", "chiusa"), parla: muso("aperti", "aperta") };
  const m = mago(g, "blu", true), cassetti = [...schedario(g, 1.55, -0.6, "#4f86c6"), ...schedario(g, 2.62, -0.35, "#e07b39", 3)], chi = fumetto(g, "Tu chi sei?", { l: 1.5, a: 0.48, corpo: 54, coda: 1 }), ecco = fumetto(g, "Ripartiamo da ieri", { l: 2.2, a: 0.48, corpo: 50, coda: 1, fondo: C.arancio }); chi.position.set(-1.75, 2.75, 0.3); ecco.position.set(-1.45, 2.75, 0.3);
  const fogli = Array.from({ length: 16 }, (_, i) => { const f = new THREE.Group(); g.add(f); pezzo(f, box(0.36, 0.46, 0.02), [C.carta, C.giallo, C.carta, "#9fd0ff"][i % 4], [0, 0, 0], [0, 0, 0], 0.014); for (let k = 0; k < 4; k++) pezzo(f, box(k ? 0.26 : 0.16, 0.03, 0.005), "#55585e", [k ? 0 : -0.05, 0.13 - k * 0.09, 0.014], [0, 0, 0], 0); return f; });
  return (t, dt) => {
    const q = giro(t, N), magia = q > 2.4 && q < 5.6, dopo = q >= 5.4 && q < 8.7; stella.rotation.z = t * 0.5; stella.scale.setScalar(0.3 * (1 + 0.14 * Math.sin(t * 5) + (magia ? 0.35 : 0)));
    pc.posa({ x: -1.6, z: 0, taglia: 0.98, giro: 0.35, ...(dopo ? { y: salta(t, 0, 0.3), sAlza: 2.6 + trema(t, 12, 0.3), dAlza: 2.6 - trema(t, 12, 0.3), bocca: 0.6 + trema(t, 13, 0.3), rabbia: -0.8 } : magia ? { schiaccia: trema(t, 16, 0.05), bocca: 1, sAlza: 1.0, dAlza: 1.0, sApre: 0.8, dApre: 0.8, rabbia: -1 } : { storto: trema(t, 2, 0.06), dAlza: 2.2, dGomito: 1.9, dApre: 0.15, bocca: chiacchiera(t) * 0.6, rabbia: -0.6 }) }); pc.foto.material.map = dopo ? (Math.floor(t * 3) % 3 ? facce.felice : facce.parla) : magia ? facce.carica : facce.vuoto;
    chi.visible = q < 2.4; ecco.visible = dopo; chi.rotation.z = trema(t, 3, 0.04); ecco.rotation.z = trema(t, 4, 0.03);
    m.posa(magia ? { x: 0.25, z: 0.35, taglia: 0.92, giro: -0.35, dAlza: 2.75 + trema(t, 7, 0.25), dApre: 0.25 + trema(t, 5, 0.25), dGomito: 0.1, polso: 0.4, sAlza: 1.4, sApre: 0.3, bocca: 0.8, occhi: 1.4, rabbia: 0.4, testaX: -0.15, cappelloY: 0.05 } : dopo ? { x: 0.25, z: 0.35, taglia: 0.92, giro: -0.2, ...urla(t), y: salta(t, 1, 0.2) } : { x: 0.25, z: 0.35, taglia: 0.92, giro: -0.6, sAlza: 1.3 + trema(t, 4, 0.2), sApre: 0.5, sGomito: 1.1, dAlza: 0.5, bocca: 0.1, occhi: 1.5 * ciglio(t), rabbia: -0.5 });
    cassetti.forEach((c, i) => { c.position.z = magia ? 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * 7 + i * 1.7)) : i % 4 === 2 ? 0.34 : 0; });
    fogli.forEach((f, i) => { const s = (q - 2.4) / 3.2 * 1.9 - i / 16 * 0.9; f.visible = s > 0 && s < 1; if (!f.visible) return; const k = 1 - s, a = V(1.55 + (i % 2) * 1.05, 1.0 + (i % 4) * 0.55, 0.3), b = V(-1.6, 1.95, 0.2); f.position.lerpVectors(a, b, s); f.position.y += Math.sin(s * Math.PI) * (1.5 + (i % 3) * 0.35); f.position.z += Math.sin(s * Math.PI) * (0.9 - (i % 3) * 0.7); f.rotation.set(Math.sin(s * 6 + i) * 0.6, s * 7 + i, Math.sin(s * 5 + i) * 0.5); f.scale.setScalar(k < 0.15 ? k / 0.15 : 1); });
    if (magia && dt && Math.floor(t * 8) !== Math.floor((t - dt) * 8)) fx.scintille(m.dove(), 5, 2.4, [C.arancio, C.giallo, C.carta]); if (scatta(t, dt, N, 5.42)) fx.scintille(g.localToWorld(V(-1.6, 2.2, 0.6)), 30, 5, [C.arancio, C.giallo, C.carta, C.blu]);
  };
}

// ───────── Volta: un'orchestra di computer, il direttore dà l'attacco a chi aspetta ─────────
function volta(g, { fx, largo }) {
  const N = 3, posti = [[-2.15, 0.55, -1.5, 0.35], [-0.75, 0.55, -2.0, 0.12], [0.75, 0.55, -2.0, -0.12], [2.15, 0.55, -1.5, -0.35], ...(largo ? [[-1.5, 1.75, -3.4, 0.15], [0, 1.75, -3.7, 0], [1.5, 1.75, -3.4, -0.15], [3.1, 1.75, -2.9, -0.4]] : [[-1.45, 1.75, -3.4, 0.15], [0, 1.75, -3.7, 0], [1.45, 1.75, -3.4, -0.15]])], FERMO = "#5f7a94", CHIAMA = "#ff9a3d", FATTO = "#5fc27a";
  pezzo(g, box(9.4, 0.55, 2.2), "#16324a", [0.3, 0.27, -2.2]); pezzo(g, box(9.4, 1.75, 1.8), "#122a3f", [0.3, 0.87, -4.1]);
  const facce = { lavora: ["┤", "┘", "┴", "└"].map((_, i) => pixel(tela(160, 120, c => { c.fillStyle = C.vetro; c.fillRect(0, 0, 160, 120); c.fillStyle = C.fosforo; for (let r = 0; r < 5; r++) c.fillRect(16, 18 + r * 18, 40 + ((r + i) * 53) % 90, 8); if (i % 2) c.fillRect(16, 106, 14, 8); }))), chiama: pixel(tela(160, 120, c => { c.fillStyle = "#3a1c05"; c.fillRect(0, 0, 160, 120); c.fillStyle = CHIAMA; c.fillRect(70, 18, 20, 54); c.fillRect(70, 84, 20, 18); })), fatto: muso("cuori", "chiusa") };
  const fila = posti.map(([x, y, z, r], i) => { const a = uno(g, { tinta: FERMO }), corpo = []; a.corpo.traverse(o => { if (o.isMesh && o.material.color?.getHexString() === FERMO.slice(1)) corpo.push(o.material); }); a.radice.traverse(o => { if (o.isMesh && !corpo.includes(o.material) && o.material.color?.getHexString() === FERMO.slice(1)) corpo.push(o.material); }); const leggio = new THREE.Group(); g.add(leggio); leggio.position.set(x + Math.sin(r) * 0.75, y, z + 0.78); leggio.rotation.y = r; pezzo(leggio, cil(0.03, 0.03, 0.55, 5), "#8b8f98", [0, 0.27, 0], [0, 0, 0], 0); tastiera(leggio, [0, 0.58, 0], [0.45, 0, 0], 0.62); return { a, corpo, x, y, z, r, i, vecchia: "" }; });
  pezzo(g, box(1.35, 0.42, 1.0), C.rosso, [0, 0.21, 0.75]); pezzo(g, box(1.42, 0.08, 1.06), C.giallo, [0, 0.42, 0.75]); const m = mago(g, "strega", true), f = fumetto(g, "Tocca a te!", { l: 1.45, a: 0.46, corpo: 52, fondo: CHIAMA, coda: -1 }), ordine = [3, 0, 2, 5, 1, 6, 4];
  return (t, dt) => {
    const n = Math.floor(t / N), q = giro(t, N), chi = ordine[((n % 7) + 7) % 7], prima = ordine[(((n - 1) % 7) + 7) % 7], colpo = q > 1.75, P = fila[chi], lato = Math.sign(P.x) || 1;
    fila.forEach(p => { const { a, x, y, z, r, i } = p, attende = i === chi && !colpo, fatto = (i === chi && colpo) || (i === prima && q < 0.9), stato = attende ? "chiama" : fatto ? "fatto" : "lavora"; a.posa({ x, y: y + (attende ? salta(t * 1.4, 0, 0.4) : fatto ? salta(t, 0, 0.2) : Math.abs(Math.sin(t * Math.PI * 2 / 0.75 + (i % 2) * 1.57)) * 0.06), z, giro: r, taglia: 0.8, ...(attende ? { sAlza: 0.6, dAlza: 2.85 + trema(t, 16, 0.25), dApre: 0.2, dGomito: 0.05, bocca: 0.8 + trema(t, 15, 0.2), rabbia: -0.8 } : { ...batte(t + i, 1), sAlza: 0.95 + trema(t + i, 34, 0.2), dAlza: 0.95 - trema(t + i, 34, 0.2), bocca: fatto ? 0.7 : 0.05, rabbia: fatto ? -0.6 : 0.2 }) }); a.foto.material.map = stato === "lavora" ? facce.lavora[Math.floor(t * 5 + i) % 4] : facce[stato]; if (stato !== p.vecchia) { p.vecchia = stato; p.corpo.forEach(k => k.color.set(stato === "chiama" ? CHIAMA : stato === "fatto" ? FATTO : FERMO)); } });
    f.visible = !colpo && q > 0.15; f.position.set(P.x + (P.x > 1.8 ? -0.5 : 0.3), P.y + 2.35 + (P.i > 3 ? -0.05 : 0.1), P.z + 0.9); f.rotation.z = trema(t, 6, 0.05);
    const b = Math.sin(t * Math.PI * 2 / 0.75); m.posa({ x: 0, y: 0.46, z: 0.75, taglia: 0.82, giro: colpo ? lato * 0.55 : Math.sin(t * 1.4) * 0.3, testaZ: b * 0.12, bocca: colpo ? 1 : 0.3, occhi: 1.4 * ciglio(t), rabbia: colpo ? 0.5 : -0.2, sAlza: 1.9 + b * 0.5, sApre: 0.55, sGomito: 0.5, dAlza: colpo ? 1.65 : 2.0 - b * 0.6, dApre: colpo ? 0.5 : 0.45, dGomito: colpo ? 0 : 0.5, polso: 0.5, storto: b * 0.05, cappelloY: colpo ? 0.08 : 0 });
    if (scatta(t, dt, N, 1.76)) { const a = m.dove(), c = g.localToWorld(V(P.x, P.y + 1.3, P.z + 0.5)); fx.saetta(a, c, { tinta0: C.carta, alone: CHIAMA, vita: 0.16, storta: 0.25 }); fx.scintille(c, 18, 4, [CHIAMA, C.giallo, C.carta]); }
  };
}

// ───────── la mailing list: il computer spara buste, i maghi le prendono ─────────
function posta(g, { largo }) {
  const maghi = (largo ? [["rosso", -2.35, 0.1], ["strega", -1.35, -0.9], ["blu", 1.35, -0.9], ["grosso", 2.4, 0.1]] : [["rosso", -1.9, 0.2], ["strega", -1.2, -0.9], ["blu", 1.2, -0.9], ["grosso", 1.95, 0.2]]).map(([c, x, z]) => [mago(g, c), x, z]);
  pezzo(g, box(1.9, 0.5, 1.2), LEGNO, [0, 0.25, 0]); const pc = OGGETTI.computer(g, [""]); pc.position.set(0, 0.5, 0); pc.scale.setScalar(1.35); const facce = [muso("aperti", "chiusa"), muso("aperti", "aperta")];
  const buste = Array.from({ length: 22 }, (_, i) => { const b = new THREE.Group(); g.add(b); pezzo(b, box(0.62, 0.42, 0.04), C.carta, [0, 0, 0], [0, 0, 0], 0.018); for (const s of [-1, 1]) for (const z of [1, -1]) pezzo(b, box(0.38, 0.025, 0.006), C.nero, [s * 0.155, 0.09, z * 0.024], [0, 0, s * 0.62], 0); pezzo(b, new THREE.IcosahedronGeometry(0.05), i % 2 ? C.rosso : C.blu, [0, -0.02, 0.03], [0, 0, 0], 0); return b; });
  return (t, dt, e = {}) => {
    const forte = e.festa ? 1.6 : 1; pc.schermo.material.map = facce[Math.floor(t * 7) % 2]; pc.scale.set(1.35 * (1 + trema(t, 22, 0.02)), 1.35 * (1 - trema(t, 22, 0.03)), 1.35);
    buste.forEach((b, i) => { const s = giro(t * 0.34 * forte + i / 22, 1), a = i * 2.399, r = s * (2.2 + (i % 5) * 0.55); b.position.set(Math.cos(a) * r * 1.25, 1.65 + Math.sin(s * 2.7) * (2.1 + (i % 4) * 0.35) - s * 0.7, 0.75 + Math.abs(Math.sin(a)) * r * 0.75); b.rotation.set(t * 2.2 + i, s * 5 + i, Math.sin(t * 2 + i) * 0.7); b.scale.setScalar(Math.min(1, s * 6) * (s > 0.92 ? (1 - s) / 0.08 : 1)); });
    maghi.forEach(([m, x, z], i) => m.posa({ x, z, taglia: 0.92, y: salta(t * (e.festa ? 1.3 : 0.9), i, e.festa ? 0.5 : 0.24), giro: x < 0 ? 0.35 : -0.35, ...urla(t, i), testaX: -0.15 }));
  };
}

// dove e doves: dove sta il soggetto nel quadro, in frazione di larghezza e altezza, da largo e da stretto. A sinistra (o sotto, sul telefono) c'è la finestra.
const D = { dove: [0.2, 0.07], doves: [0, -0.24] };
export const SCENE = {
  dietro: attorno(false), davanti: attorno(true),
  soli: palco("#1d2a5c", "#141c3d", soli, { ...D, luce: [1.5, 1.4], z: 8.8, zs: 15.5, mira: 1.7, posa: 4.6, scena: (s, q) => { luna(s, q.largo ? 3.9 : 1.6, q.largo ? 3.7 : 4.9, -5, 1.5); notte(s); } }),
  banco: palco(C.giallo, "#cf9f22", ATTI.banco, { ...D, luce: [1.9, 1.6], z: 6.7, zs: 12.5, w: 4, ws: 3.4, mira: 1.55 }),
  sbobina: palco("#d93a78", "#a8265a", sbobina, { ...D, dove: [0.205, 0.07], luce: [1.8, 1.6], z: 10.2, zs: 17.2, mira: 1.75, posa: 6.2 }),
  celestiale: palco("#141c5c", "#0d1240", celestiale, { ...D, luce: [1.5, 1.5], z: 9.6, zs: 17.6, mira: 2.0, occhio: 2.2, posa: 1.6, scena: s => stelle(s, 110, -7, [1, 10], 12) }),
  parterre: palco("#0f1636", "#3a1c10", parterre, { ...D, luce: [1.7, 1.6], z: 9.3, zs: 15.8, mira: 1.7, posa: 5.4 }),
  arturo: palco("#cfe6fb", "#7fb4e2", arturo, { ...D, luce: [2.0, 1.5], z: 9.0, zs: 16.6, mira: 1.85, posa: 4.1 }),
  volta: palco("#081a2b", "#0c2236", volta, { ...D, luce: [1.7, 1.6], z: 9.2, zs: 17.2, mira: 1.9, occhio: 2.6, posa: 1.0, scena: s => { for (let i = 0; i < 6; i++) pezzo(s, new THREE.TorusGeometry(3.4 + i * 1.8, 0.02, 4, 70), luce("#1f4a66"), [2.4, 0.5, -6.5], [0, 0, 0], 0); stelle(s, 60, -7, [2, 10], 12); } }),
  posta: palco(C.rosso, "#a3141b", posta, { ...D, luce: [1.9, 1.7], z: 9.8, zs: 16, mira: 1.75, posa: 3 }),
};
