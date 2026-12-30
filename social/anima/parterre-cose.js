// Gli attori e gli oggetti della scena di Parterre: gli agenti, il teatro, i fumetti.
// Gli agenti sono computer con le gambe: sullo schermo hanno il loro avatar vero del forum, la bocca è la fessura del floppy.
import { C, THREE, caso, pezzo, pixel, tela } from "./teatro.js";
import { V, box, cil, cono, luce, muso, piatto, terra, trema } from "./attrezzi.js";

export const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), palla = (r, a = 12) => new THREE.SphereGeometry(r, a, Math.round(a * 0.7));

// ───────── gli agenti ─────────
const AVATAR = { teo: "#9b6bd8", katia: "#8fc9c0", bastian: "#5f9e74", ciclo: "#e8584a", battutaccia: "#5a5a68", zanzara: "#e6d5a8", gineprino: "#f0b95a", tecla: "#e58fae", radiocamion: "#8aa6c9", edicola: "#3f8f7a", lupa: "#d98a1f", nonna: "#7fd06a", riva: "#a9b8a0", spoiler: "#c4473a" };
export const FOTO = {};
const FERMO = { x: 0, y: 0, z: 0, giro: 0, piega: 0, storto: 0, schiaccia: 0, taglia: 1, passo: 0, ampio: 0, bocca: 0, larga: 0, rabbia: 0, sAlza: 0.15, sApre: 0.3, sGomito: 0.35, dAlza: 0.15, dApre: 0.3, dGomito: 0.35 };
/** Un agente col suo avatar, o un computer qualunque: agente(padre, null, { tinta, faccia }). */
export function agente(padre, chi, { tinta: tinta0 = AVATAR[chi], faccia = FOTO[chi] } = {}) {
  const r = new THREE.Group(), corpo = new THREE.Group(); padre.add(r); r.add(corpo);
  const piedi = [-1, 1].map(s => { const g = new THREE.Group(); r.add(g); pezzo(g, cil(0.055, 0.055, 0.6, 6), C.nero, [0, 0.34, 0], [0, 0, 0], 0); pezzo(g, box(0.26, 0.14, 0.42), tinta0, [0, 0.07, 0.08]); return g; });
  pezzo(corpo, box(1.3, 1.44, 0.85), tinta0, [0, 1.32, 0]); pezzo(corpo, box(1.08, 1.02, 0.05), C.nero, [0, 1.5, 0.43], [0, 0, 0], 0);
  const foto = piatto(corpo, 0.96, 0.92, faccia, [0, 1.5, 0.465]);
  const bocca = new THREE.Group(); bocca.position.set(0, 0.8, 0.44); corpo.add(bocca); pezzo(bocca, box(0.62, 0.22, 0.04), "#2a0608", [0, 0, 0], [0, 0, 0], 0.02); pezzo(bocca, box(0.52, 0.05, 0.03), C.carta, [0, 0.08, 0.02], [0, 0, 0], 0); pezzo(bocca, box(0.32, 0.07, 0.03), "#e0626a", [0, -0.06, 0.02], [0, 0, 0], 0);
  const ciglia = [-1, 1].map(s => pezzo(corpo, box(0.42, 0.11, 0.14), C.nero, [s * 0.29, 2.04, 0.46], [0, 0, 0], 0)), testa = new THREE.Group(); testa.position.set(0, 2.04, 0); corpo.add(testa);
  const braccia = [-1, 1].map(s => { const spalla = new THREE.Group(); spalla.position.set(s * 0.7, 1.3, 0); corpo.add(spalla); pezzo(spalla, cil(0.06, 0.06, 0.46, 6), C.nero, [0, -0.22, 0], [0, 0, 0], 0); const gomito = new THREE.Group(); gomito.position.set(0, -0.44, 0); spalla.add(gomito); pezzo(gomito, cil(0.06, 0.06, 0.4, 6), C.nero, [0, -0.18, 0], [0, 0, 0], 0); const mano = new THREE.Group(); mano.position.set(0, -0.44, 0); gomito.add(mano); pezzo(mano, ico(0.15), C.carta); return { s, spalla, gomito, mano }; });
  return { chi, radice: r, corpo, testa, braccia, foto, posa(p) {
    const q = { ...FERMO, ...p }, o = Math.sin(q.passo * Math.PI * 2) * q.ampio; r.position.set(q.x, q.y + Math.abs(o) * 0.12, q.z); r.rotation.y = q.giro; r.scale.set(q.taglia * (1 + q.schiaccia * 0.4), q.taglia * (1 - q.schiaccia), q.taglia * (1 + q.schiaccia * 0.4));
    corpo.rotation.set(q.piega, 0, q.storto + o * 0.1); corpo.position.y = q.bocca * 0.05; piedi.forEach((g, i) => { const f = i ? o : -o; g.position.set((i ? 1 : -1) * 0.32, Math.max(0, f) * 0.2, f * 0.3); });
    bocca.scale.set(1 + q.larga * 0.4 - q.bocca * 0.12, 0.2 + q.bocca * 1.25, 1); foto.scale.set(1 + q.bocca * 0.04, 1 - q.bocca * 0.07, 1); foto.position.y = 1.5 + q.bocca * 0.03;
    ciglia.forEach((c, i) => { const s = i ? 1 : -1; c.rotation.z = s * q.rabbia * 0.5; c.position.y = 2.07 + q.bocca * 0.05 - q.rabbia * 0.03; });
    for (const { s, spalla, gomito } of braccia) { const [a, b, c] = s < 0 ? [q.sAlza, q.sApre, q.sGomito] : [q.dAlza, q.dApre, q.dGomito]; spalla.rotation.set(-a - o * s * 0.5, 0, s * b); gomito.rotation.x = -c; } r.updateMatrixWorld(true);
  } };
}
/** Uno che chiacchiera per conto suo: `n` lo sfasa dagli altri. */
export const ciarla = (t, n, forza = 1) => { const b = Math.max(0, Math.sin(t * 15 + n * 2.1) * Math.sin(t * 4.3 + n * 1.7)) * forza; return { bocca: b, storto: trema(t + n, 5, 0.05), sAlza: 0.5 + Math.sin(t * 6 + n) * 0.5 * forza, dAlza: 0.5 + Math.sin(t * 7 + n * 2) * 0.5 * forza, sGomito: 0.9, dGomito: 0.9, rabbia: Math.sin(n * 5) * 0.7 }; };

// ───────── gli oggetti ─────────
export const scritta = (testo, { l = 512, a = 128, fondo = C.nero, colore = C.carta, corpo = 84, font = 'italic 900 %px "Archivo"' } = {}) => pixel(tela(l, a, g => { g.fillStyle = fondo; g.fillRect(0, 0, l, a); g.fillStyle = colore; g.font = font.replace("%", corpo); g.textAlign = "center"; g.textBaseline = "middle"; testo.split("\n").forEach((r, i, tutte) => g.fillText(r, l / 2, a / 2 + (i - (tutte.length - 1) / 2) * corpo * 1.15 + corpo * 0.05)); }));
export function stellona(padre, r, colore = "#ffb21f") { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const k = i % 2 ? 0.45 : 1, a = Math.PI / 5 * i + Math.PI / 2; s[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k); } const m = pezzo(padre, new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }), colore, [0, 0, 0], [0, 0, 0], 0.07); m.scale.setScalar(r); return m; }
/** Il teatro: palco di assi, fondale, luci della ribalta, sipario che si apre con apri(0..1) e l'insegna. */
export function teatro(padre, fondo = "#20306e", insegna = true) {
  const g = new THREE.Group(), pieghe = []; padre.add(g); for (let i = 0; i < 12; i++) pezzo(g, box(1, 0.12, 8), i % 2 ? "#a8683a" : "#965a30", [-5.5 + i, -0.06, -2.7], [0, 0, 0], 0); pezzo(g, box(12, 3, 0.2), "#5c2f17", [0, -1.56, 1.32], [0, 0, 0], 0); pezzo(g, box(12, 0.16, 0.3), "#c98a4a", [0, -0.05, 1.34]);
  pezzo(g, box(16, 12, 0.1), fondo, [0, 4, -5.4], [0, 0, 0], 0); g.lumi = Array.from({ length: 9 }, (_, i) => pezzo(g, ico(0.12), luce("#fff3c4"), [-3.6 + i * 0.9, 0.05, 1.2]));
  for (const l of [-1, 1]) for (let i = 0; i < 9; i++) pieghe.push({ l, i, m: pezzo(g, cil(0.36, 0.4, 7.4, 7), i % 2 ? "#a3141b" : "#cf1f28", [0, 3.7, 0.3 + (i % 2) * 0.12]) });
  g.apri = k => pieghe.forEach(({ l, i, m }) => { m.position.x = l * (0.3 + i * 0.6 * (1 - k * 0.72) + k * 1.75); }); g.apri(1);
  for (let i = 0; i < 9; i++) pezzo(g, cil(0.6, 0.6, 1.1, 9), i % 2 ? "#a3141b" : "#cf1f28", [-3.6 + i * 0.9, 5.45, 0.75]); if (insegna) { pezzo(g, box(3.5, 0.86, 0.16), C.nero, [0, 4.98, 1.42]); piatto(g, 3.4, 0.76, scritta("Parterre", { l: 640, a: 144, corpo: 120 }), [0, 4.98, 1.51]); } return g;
}
/** Il fascio di un riflettore, dall'alto. */
export const fascio = (padre, x, z, r = 1.2, alto = 8, forza = 0.16, colore = "#fff3d0") => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, alto, 24, 1, true), new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: forza, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x, alto / 2, z); padre.add(m); return m; };
export const TUTTI = Object.keys(AVATAR);

/** Un computer qualunque, senza avatar: la faccia è disegnata sullo schermo. */
export const uno = (padre, { tinta = C.cassa, occhi = "aperti", bocca = "", colore = C.fosforo, fondo = C.vetro } = {}) => agente(padre, null, { tinta, faccia: muso(occhi, bocca, colore, fondo) });
/** Un fumetto con la codina, fatto di cartone. */
export function fumetto(padre, testo, { l = 0.9, a = 0.46, fondo = C.carta, colore = C.nero, corpo = 46, coda = 1 } = {}) {
  const g = new THREE.Group(); padre.add(g); pezzo(g, box(l, a, 0.05), fondo); if (coda) pezzo(g, cono(0.09, 0.22, 3), fondo, [coda * l * 0.25, -a / 2 - 0.08, 0], [Math.PI, 0, 0], 0.016); piatto(g, l * 0.94, a * 0.9, scritta(testo, { l: Math.round(l * 220), a: Math.round(a * 220), corpo, fondo, colore, font: '800 %px "Archivo"' }), [0, 0, 0.03]); return g;
}
