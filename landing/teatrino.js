// Mette le scene nelle <canvas data-scena="nome"> della pagina: un solo renderer, disegnato a turno nelle tele accese.
// Una scena si monta quando serve. Con "moto ridotto" o ?fermo resta la posa ferma, altrimenti si muove a 30 fotogrammi.
import { SCENE, pronta } from "./scene-progetti.js";
import { Effetti, THREE, semina } from "../social/anima/teatro.js";

const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("fermo");
const tele = new Map(), stato = { mx: 0, my: 0, festa: false }; let renderer, attesa = null;

function monta(q) {
  const S = SCENE[q.dataset.scena], g2 = q.getContext("2d"), io = { q, viva: false, t: S.posa };
  io.monta = () => {
    const w = q.clientWidth, h = q.clientHeight; if (!w || !h) return; const dpr = Math.min(devicePixelRatio || 1, w * h > 7e5 ? 1.5 : 2);
    Object.assign(io, { w, h, W: Math.round(w * dpr), H: Math.round(h * dpr) }); q.width = io.W; q.height = io.H; semina(11);
    const scena = io.scena = new THREE.Scene(), cielo = new THREE.HemisphereLight(0xffffff, 0x8a86b8, S.luce[0]), sole = new THREE.DirectionalLight(0xffffff, S.luce[1]); sole.position.set(-3, 6, 7); scena.add(cielo, sole);
    const fx = io.fx = new Effetti(scena); fx.parete = -6; let cam, dati;
    if (S.pixel) {        // la camera guarda dritto: a z = 0 un'unità vale sempre gli stessi pixel
      const D = 14, fov = 30, u = 2 * D * Math.tan(fov * Math.PI / 360) / h, a = document.querySelector("[data-finestra]").getBoundingClientRect(), b = q.getBoundingClientRect();
      cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 60); cam.position.set(0, 0, D); dati = { w, h, u, r: { x: a.x - b.x, y: a.y - b.y, w: a.width, h: a.height } };
    } else { const k = S.quadro(w, h); cam = new THREE.PerspectiveCamera(k.fov, w / h, 0.1, 80); cam.position.set(...k.pos); cam.lookAt(...k.mira); cam.setViewOffset(w, h, -k.dove[0] * w, -k.dove[1] * h, w, h); dati = k; }
    io.cam = cam; io.passo = S.crea(scena, { ...dati, fx }); io.disegna(0);
  };
  io.disegna = dt => {
    if (!io.scena) return; io.t += dt; io.passo(io.t, dt, stato); io.fx.t = io.t; if (dt) io.fx.passo(dt);
    renderer.setSize(io.W, io.H, false); renderer.setClearColor(S.sfondo ?? 0, S.sfondo ? 1 : 0); renderer.render(io.scena, io.cam); g2.clearRect(0, 0, io.W, io.H); g2.drawImage(renderer.domElement, 0, 0, io.W, io.H);
  };
  io.monta(); return io;
}
const prendi = nome => { const q = document.querySelector(`canvas[data-scena="${nome}"]`); if (!tele.has(nome)) tele.set(nome, monta(q)); return tele.get(nome); };
/** Accende le scene date e spegne le altre; `poi` sono quelle da preparare appena il browser è libero. */
function accendi(nomi, poi = []) {
  if (!renderer) { attesa = [nomi, poi]; return; }
  for (const [n, io] of tele) io.viva = nomi.includes(n);
  for (const n of nomi) { const io = prendi(n); io.viva = true; if (io.q.clientWidth !== io.w || io.q.clientHeight !== io.h) io.monta(); else { io.t = SCENE[n].posa; io.fx.pulisci(); io.disegna(0); } }
  (window.requestIdleCallback ?? setTimeout)(() => poi.forEach(prendi));
}
window.teatrino = { stato, accendi };

(async () => {
  try {
    await Promise.all(['34px "Departure Mono"', 'italic 900 78px "Archivo"', '800 78px "Archivo"'].map(f => document.fonts.load(f)).concat(pronta()));
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); if (attesa) accendi(...attesa); document.documentElement.classList.add("vivo");
    new ResizeObserver(() => { for (const io of tele.values()) if (io.viva && (io.q.clientWidth !== io.w || io.q.clientHeight !== io.h)) io.monta(); }).observe(document.querySelector(".palcoscenico"));
    addEventListener("pointermove", e => { stato.mx = e.clientX / innerWidth * 2 - 1; stato.my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    let inVista = true; new IntersectionObserver(([e]) => { inVista = e.isIntersecting; }).observe(document.querySelector(".palcoscenico"));
    if (!quieto) { let prima = performance.now(); const giro = ora => { requestAnimationFrame(giro); if (document.hidden || !inVista || ora - prima < 31) return; const dt = Math.min(0.06, (ora - prima) / 1000); prima = ora; for (const io of tele.values()) if (io.viva) io.disegna(dt); }; requestAnimationFrame(giro); }
  } catch (e) { console.error(e); document.documentElement.classList.add("senza-3d"); }
})();
