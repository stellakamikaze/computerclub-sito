// Gli attrezzi delle scene: i maghi con la bocca che si legge da vicino e gli oggetti. Nascono per i video del club, la home ne usa una parte.
import { C, Mago, THREE, caso, pezzo, pixel, tela, via } from "./teatro.js";
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const box = (...a) => new THREE.BoxGeometry(...a), cil = (...a) => new THREE.CylinderGeometry(...a), cono = (...a) => new THREE.ConeGeometry(...a);
export const luce = c => new THREE.MeshBasicMaterial({ color: c });
export const trema = (t, f = 40, a = 0.03) => Math.sin(t * f) * a;
export const nuda = s => s.toLowerCase().replace(/[^a-zàèéìòù]/g, "");
export const batte = (t, forza = 1) => ({ sAlza: 1.15 + trema(t, 38, 0.2 * forza), dAlza: 1.15 - trema(t, 38, 0.2 * forza), sGomito: 0.35, dGomito: 0.35, sApre: 0.02, dApre: 0.02 });
export const ciglio = t => t % 2.3 < 0.09 ? 0.1 : 1;
export const ogni = (t, n) => Math.floor(t * 30 + 0.5) % n === 0;

export const VESTI = { blu: C.blu, rosso: C.rosso, strega: C.viola, grosso: "#3f8f4f" };
/** Un mago con la bocca che si legge da vicino: denti e lingua. La strega non ha la barba e ha i capelli arancio, il grosso è grosso. */
export function mago(padre, chi = "blu", bacchetta = false) {
  const m = new Mago(padre, VESTI[chi]); m.chi = chi; m.bacchetta.visible = bacchetta;
  pezzo(m.bocca, box(0.17, 0.045, 0.02), C.carta, [0, 0.072, 0.02], [0, 0, 0], 0); pezzo(m.bocca, box(0.11, 0.06, 0.02), "#e0626a", [0, -0.06, 0.02], [0, 0, 0], 0);
  if (chi === "strega") { m.barba.visible = false; m.barba.material.color.set("#e8762c"); } if (chi === "rosso") m.barba.material.color.set("#ffe9b8"); if (chi === "grosso") m.barba.material.color.set("#4a3a2e");
  const posa = m.posa.bind(m), grande = chi === "grosso" ? 1.16 : chi === "rosso" ? 0.9 : 1;
  m.posa = p => posa({ ...p, taglia: (p.taglia ?? 1) * grande });
  if (chi !== "strega") m.bocca.position.z = 0.49;      // la bocca sta davanti alla barba, altrimenti da vicino non si vede parlare
  return m;
}
export const piatto = (padre, w, h, tex, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(...p); m.rotation.set(...r); padre.add(m); return m; };
/** La finestra d'avviso della procedura guidata, come oggetto di scena. */
export const avviso = (titolo, riga, fondo = C.bluScuro) => pixel(tela(300, 130, g => {
  g.fillStyle = C.nero; g.fillRect(0, 0, 300, 130); g.fillStyle = C.cassa; g.fillRect(3, 3, 294, 124); g.fillStyle = fondo; g.fillRect(7, 7, 286, 28); g.fillStyle = C.carta; g.font = '19px "Departure Mono"'; g.textBaseline = "middle"; g.fillText(titolo, 14, 22);
  g.fillStyle = C.nero; g.font = '26px "Departure Mono"'; g.textAlign = "center"; g.fillText(riga, 150, 82);
}));
export const muso = (occhi, bocca, colore = C.fosforo, fondo = C.vetro) => pixel(tela(160, 120, g => {
  g.fillStyle = fondo; g.fillRect(0, 0, 160, 120); g.fillStyle = colore;
  if (occhi === "cuori") for (const x of [44, 116]) for (const [dx, dy, w] of [[-14, -8, 12], [2, -8, 12], [-14, 0, 28], [-8, 8, 16], [-3, 14, 6]]) g.fillRect(x + dx, 36 + dy, w, 9);
  else for (const x of [40, 104]) g.fillRect(x, occhi === "chiusi" ? 42 : 26, 16, occhi === "chiusi" ? 5 : 26);
  if (bocca === "aperta") g.fillRect(50, 72, 60, 30); else { g.fillRect(44, 76, 72, 8); g.fillRect(36, 68, 9, 9); g.fillRect(115, 68, 9, 9); }
  g.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < 120; y += 4) g.fillRect(0, y, 160, 1);
}));
export function cuore(padre, r, colore) {
  const s = new THREE.Shape(); s.moveTo(0, -1); s.lineTo(1, 0.1); s.lineTo(0.95, 0.6); s.lineTo(0.55, 0.85); s.lineTo(0, 0.45); s.lineTo(-0.55, 0.85); s.lineTo(-0.95, 0.6); s.lineTo(-1, 0.1);
  const m = pezzo(padre, new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }), luce(colore), [0, 0, 0], [0, 0, 0], 0.09); m.scale.setScalar(r); return m;
}
/** Un tubo fra due punti che si muovono. */
export function tubo(padre, r, colore) { const m = pezzo(padre, cil(r, r, 1, 6), colore, [0, 0, 0], [0, 0, 0], 0.02), su = V(0, 1, 0); m.tira = (a, b) => { const d = b.clone().sub(a); m.scale.set(1, Math.max(0.01, d.length()), 1); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(su, d.normalize()); }; return m; }
/** Un braccio di metallo che esce dal computer: due tubi, il gomito e un attrezzo in punta. */
export function braccio(padre, attrezzo) {
  const a = tubo(padre, 0.055, "#8b8f98"), b = tubo(padre, 0.045, "#8b8f98"), g = pezzo(padre, new THREE.IcosahedronGeometry(0.1), C.rosso), punta = new THREE.Group(); padre.add(punta); attrezzo(punta);
  return { punta, tira(da, al, alza = 0.7) { const m = da.clone().lerp(al, 0.5); m.y += alza; a.tira(da, m); b.tira(m, al); g.position.copy(m); punta.position.copy(al); } };
}
export const pinza = g => { pezzo(g, box(0.28, 0.12, 0.2), C.rosso); for (const s of [-1, 1]) pezzo(g, box(0.07, 0.26, 0.16), "#8b8f98", [s * 0.13, -0.16, 0], [0, 0, s * -0.15]); };
/** Il computer cattivo: la mascella si apre di `apre` radianti. */
export function mostro(padre) {
  const g = new THREE.Group(); padre.add(g); const sotto = new THREE.Group(), sopra = new THREE.Group(); g.add(sotto, sopra); sopra.position.set(0, 0.5, -0.5);
  pezzo(sotto, box(1.7, 0.5, 1.2), "#8f8468", [0, 0.25, 0]); pezzo(sotto, box(1.5, 0.06, 1), "#7c0f12", [0, 0.5, 0.02], [0, 0, 0], 0); pezzo(sotto, box(0.55, 0.07, 0.95), "#e0626a", [0, 0.55, 0.2]);
  pezzo(sopra, box(1.7, 1.35, 1.2), "#a2977c", [0, 0.7, 0.5]); g.schermo = piatto(sopra, 1.4, 0.95, pixel(tela(160, 110, c => { c.fillStyle = "#1c0508"; c.fillRect(0, 0, 160, 110); c.fillStyle = "#ff3b30"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(80 + s * 62, 24); c.lineTo(80 + s * 12, 58); c.lineTo(80 + s * 20, 74); c.lineTo(80 + s * 56, 70); c.fill(); } c.fillStyle = "#fff3b0"; c.fillRect(42, 54, 10, 12); c.fillRect(108, 54, 10, 12); })), [0, 0.78, 1.11]);
  for (let i = 0; i < 7; i++) { pezzo(sopra, cono(0.1, 0.3, 4), C.carta, [-0.72 + i * 0.24, -0.1, 1.04], [Math.PI, 0, 0]); pezzo(sotto, cono(0.1, 0.28, 4), C.carta, [-0.6 + i * 0.2, 0.62, 0.55]); }
  g.apri = r => { sopra.rotation.x = -r; }; return g;
}
export const cometasti = (fx, dove, n, v = 3) => { for (let i = 0; i < n; i++) { const m = pezzo(fx.scena, box(0.11, 0.08, 0.11), i % 5 ? C.carta : C.rosso, [dove.x + caso(-0.4, 0.4), dove.y, dove.z + caso(-0.1, 0.1)], [caso(0, 3), 0, 0], 0.014); fx.lancia(m, V(caso(-1.2, 1.2), caso(0.7, 1.2) * v, caso(-0.3, 1.2)), { vita: 1.6 }); } };
export const tastiera = (padre, p, r = [0, 0, 0], s = 1) => { const g = new THREE.Group(); padre.add(g); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); pezzo(g, box(1.0, 0.09, 0.4), C.cassa); for (let r0 = 0; r0 < 3; r0++) for (let c = 0; c < 9; c++) pezzo(g, box(0.085, 0.05, 0.09), (r0 + c) % 7 ? C.carta : C.rosso, [-0.4 + c * 0.1, 0.06, -0.12 + r0 * 0.12], [0, 0, 0], 0.008); return g; };
export const stelle = (padre, n, z, alto = [1, 8], largo = 4) => { for (let i = 0; i < n; i++) pezzo(padre, box(0.05, 0.05, 0.01), luce(i % 3 ? C.carta : C.giallo), [caso(-largo, largo), caso(...alto), z], [0, 0, 0], 0); };
export const terra = (padre, colore, fondo = -14) => pezzo(padre, box(40, 0.1, 18 - fondo), colore, [0, -0.05, fondo / 2 + 4], [0, 0, 0], 0);
