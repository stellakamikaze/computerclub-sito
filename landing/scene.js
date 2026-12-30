// I pezzi comuni delle scene e quella d'apertura; i mondi dei progetti stanno in scene-progetti.js. Tutto coi maghi e gli oggetti dei reel (social/anima, solo in lettura).
// Ogni scena: {sfondo, luce: [cielo, sole], posa: l'istante fermo della foto, quadro(w, h) → la camera, crea(gruppo, cose) → passo(t)}.
import { C, OGGETTI, THREE, pezzo } from "../social/anima/teatro.js";
import { V, batte, box, cil, luce, mago, muso, stelle, tastiera, terra, trema, ciglio } from "../social/anima/attrezzi.js";

export const LEGNO = "#7a4020", LEGNO2 = "#5c2f17";
export const salta = (t, i = 0, a = 0.3) => Math.abs(Math.sin(t * 6 + i)) * a;
export const chiacchiera = (t, i = 0) => Math.max(0, 0.5 + 0.35 * Math.sin(t * 13 + i) + 0.3 * Math.sin(t * 7.3 + i * 2)) * (Math.sin(t * 1.7 + i) > -0.6 ? 1 : 0.1);

const banco = (g, x, w, z = 0, alto = 0.8) => { pezzo(g, box(w, 0.12, 0.9), LEGNO, [x, alto, z]); for (const s of [-1, 1]) pezzo(g, box(0.14, alto, 0.7), LEGNO2, [x + s * (w / 2 - 0.15), alto / 2, z]); };
export const luna = (g, x, y, z, r = 2) => { const l = pezzo(g, cil(r, r, 0.1, 22), luce(C.giallo), [x, y, z], [Math.PI / 2, 0, 0], 0); for (const [a, b, q] of [[-0.35, 0.3, 0.17], [0.3, -0.2, 0.22], [0.1, 0.45, 0.1]]) pezzo(l, cil(q * r, q * r, 0.02, 12), luce("#e5b93a"), [a * r, 0.06, -b * r], [0, 0, 0], 0); };

export const ATTI = {
  /** Due maghi sullo stesso computer aperto: uno batte, l'altro ci mette le mani. */
  banco(g, { w, fx }) {
    const stretto = w < 3.2, a = mago(g, "blu"), b = mago(g, "rosso", true), pc = OGGETTI.computer(g, ["10 PRINT", "20 GOTO 10"]), x = stretto ? 0.85 : 1.2;
    banco(g, 0, stretto ? 2.4 : 3.3, 0); pc.position.set(0, 0.86, -0.05); pc.scale.setScalar(stretto ? 0.72 : 0.9); pc.rotation.y = 0; tastiera(g, [-0.02, 0.92, 0.62], [0.2, 0, 0], 0.62);
    const facce = [muso("aperti", "chiusa"), muso("chiusi", "aperta")];
    return (t, dt) => {
      a.posa({ x: -x, z: -0.15, taglia: 0.86, giro: 0.95, ...batte(t), piega: 0.08, testaY: 0.12, bocca: 0.1, occhi: 1.2 * ciglio(t), rabbia: 0.1 });
      const colpo = Math.sin(t * 5); b.posa({ x: x + 0.05, z: -0.15, taglia: 1.0, giro: -0.95, dAlza: 1.35 + colpo * 0.25, dGomito: 0.3, dApre: 0.05, sAlza: 0.5, polso: 0.6, occhi: 1.8, rabbia: -0.5, bocca: 0.35, testaX: 0.1, testaZ: Math.sin(t * 2) * 0.1 });
      pc.schermo.material.map = facce[Math.sin(t * 2.6) > 0.75 ? 1 : 0]; pc.rotation.z = trema(t, 11, 0.02);
      if (dt && Math.floor(t * 2.2) !== Math.floor((t - dt) * 2.2)) fx.scintille(g.localToWorld(V(0.42, 1.7, 0.2)), 12, 3.2);
    };
  },
};

// ───────── i luoghi ─────────
/** A tutto schermo, come nei reel: un colore, il pavimento, l'azione. `dove` sposta il soggetto nel quadro (frazione della larghezza e dell'altezza). */
export const palco = (sfondo, suolo, atto, opz = {}) => ({
  sfondo, luce: opz.luce ?? [1.8, 1.5], posa: opz.posa ?? 2,
  quadro: (w, h) => { const largo = w > h; return { pos: [0, opz.occhio ?? 1.9, (largo ? opz.z ?? 7 : opz.zs ?? 9)], mira: [0, opz.mira ?? 1.6, 0], fov: 38, dove: largo ? opz.dove ?? [0, 0] : opz.doves ?? [0, 0.12], w: largo ? opz.w ?? 4.4 : opz.ws ?? 3.7, largo }; },
  crea(s, q) { terra(s, suolo, -5); opz.scena?.(s, q); const g = new THREE.Group(); s.add(g); return (typeof atto === "string" ? ATTI[atto] : atto)(g, { ...q, ...opz, w: q.w }); },
});
export const notte = s => { stelle(s, 90, -8, [1, 9], 11); };

/** Attorno a una finestra vera della pagina: i maghi stanno dietro al suo bordo, uno le sta davanti. Le misure arrivano dal DOM. */
export const attorno = davanti => ({
  sfondo: davanti ? null : C.blu, luce: [2.0, 1.75], posa: 1.2, pixel: true,
  crea(s, q) {
    const { r, w, h, u } = q, px = (x, y) => [(x - w / 2) * u, (h / 2 - y) * u], largo = w > 700, g = new THREE.Group(); s.add(g);
    // [chi, x, altezza in pixel, giro]: gli occhi stanno sempre appena sopra il bordo della finestra
    const chi = largo ? [["strega", r.x + r.w * 0.36, 430, -0.1], ["rosso", r.x + r.w * 0.6, 440, 0.05], ["grosso", r.x + r.w * 0.84, 385, -0.3]] : [["strega", r.x + r.w * 0.13, 330, 0.25], ["blu", r.x + r.w * 0.39, 345, 0.05], ["rosso", r.x + r.w * 0.64, 350, -0.1], ["grosso", r.x + r.w * 0.87, 285, -0.3]], GRANDE = { grosso: 1.16, rosso: 0.9 };
    if (!davanti) { const [, y] = px(0, h * (largo ? 0.74 : 0.6)); const p = pezzo(s, box(w * u * 3, h * u, 0.1), "#1f66bb", [0, y - h * u / 2, -3], [0, 0, 0], 0); p.scale.x = 1; }
    const S = alto => alto * u / 3.1, fila = davanti ? [] : chi.map(([c, x, alto, giro]) => { const m = mago(g, c), k = S(alto), [X, bordo] = px(x, r.y - (largo ? 30 : 24)), Y = bordo - 1.8 * k * (GRANDE[c] ?? 1); return { m, k, X, Y, giro }; });
    const mani = davanti ? chi.map(([c, x, alto]) => { const k = S(alto), h2 = new THREE.Group(); g.add(h2); const [X, Y] = px(x, r.y - 4); h2.position.set(X, Y, 0); h2.scale.setScalar(k); for (const l of [-1, 1]) { const m = pezzo(h2, new THREE.IcosahedronGeometry(0.135), C.pelle, [l * 0.6, 0, 0.1]); m.scale.y = 0.85; } return h2; }) : [];
    let capo = null; if (davanti && w > 900) { const alto = 640, k = S(alto), [X, Y] = px(r.x - 118, h - 74); capo = { m: mago(g, "blu", true), k, X, Y }; }
    return (t, dt, e = {}) => {
      fila.forEach(({ m, k, X, Y, giro }, i) => m.posa({ x: X, y: Y + Math.sin(t * 1.5 + i * 1.9) * 0.05 * k, z: -0.6, taglia: k, giro: giro + (e.mx ?? 0) * 0.35, testaX: 0.12 - (e.my ?? 0) * 0.15, testaZ: Math.sin(t * 1.2 + i * 2) * 0.1, occhi: 1.45 * ciglio(t + i * 0.83), rabbia: -0.5, bocca: e.festa ? 1 : i === 1 ? chiacchiera(t, i) * 0.7 : 0.12, sAlza: 1.5, dAlza: 1.5, sGomito: 0.7, dGomito: 0.7, cappelloY: e.festa ? salta(t * 2, i, 0.4) : 0 }));
      if (!capo) return; const { m, k, X, Y } = capo;
      m.posa({ x: X, y: Y + salta(t * 0.5, 0, 0.03) * k, z: 0.6, taglia: k, giro: 0.5, testaY: 0.1 + (e.mx ?? 0) * 0.3, testaZ: Math.sin(t * 1.7) * 0.08, occhi: 1.25 * ciglio(t), rabbia: 0, bocca: chiacchiera(t), dAlza: 1.62 + Math.sin(t * 2.4) * 0.1, dApre: 0.02, dGomito: 0.05, polso: 0.55, sAlza: 0.9, sApre: 0.7, sGomito: 1.2 });
    };
  },
});
