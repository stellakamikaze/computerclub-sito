// node landing/foto.mjs CARTELLA [indirizzo] [prove separate da virgola]: guarda la home a 1440x900 e a 390x844.
// Senza indirizzo apre l'anteprima del tema (prima: cd strumenti && node anteprima-tema.mjs ..), servita con la CSP del sito.
// Le prove, tutte se non se ne scrive nessuna:
//   scene   i nove passi coi maghi, l'iscrizione riuscita e la scrivania
//   pose    i nove passi con le pose ferme, come li vede un telefono prima del primo tocco
//   misure  altre otto finestre, dal telefono stretto al portatile basso: il testo di ogni passo ci sta senza scorrere?
//   nojs    la pagina senza JavaScript
//   vivo    Avanti fino in fondo, fotogrammi al secondo, un'email sbagliata; il modulo giusto si prova solo in anteprima
//   lento   il telefono col processore rallentato sei volte: che cosa scarica e quanto si blocca, prima e dopo il primo tocco
// Una riga per prova: dice se qualcosa esce di lato, se un testo non sta nella finestra, e ogni errore in console. Con un errore esce 1.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apri, pausa, servi } from "./cromo.mjs";

const [fuori, ...resto] = process.argv.slice(2), sito = resto.find(a => /^https?:/.test(a)), scelte = resto.find(a => !/^https?:/.test(a))?.split(",");
if (!fuori || fuori.startsWith("-")) { console.log("uso: node landing/foto.mjs CARTELLA [indirizzo] [scene,pose,misure,nojs,vivo,lento]"); process.exit(2); }
// la Content-Security-Policy del sito: le scene devono girare anche con questa
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com https://cdn.jsdelivr.net/ghost/ https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net/ghost/ https://fonts.bunny.net; img-src 'self' data: https:; font-src 'self' data: https://cdn.jsdelivr.net/ghost/ https://fonts.bunny.net; connect-src 'self' https://cdn.jsdelivr.net/ghost/; media-src 'self' https:; worker-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'";
const server = sito ? null : await servi(CSP), base = sito ?? server.url, con = coda => base + (base.includes("?") ? "&" : "?") + coda;
const MISURE = { largo: { w: 1440, h: 900 }, stretto: { w: 390, h: 844, k: 2, mobile: true } };
mkdirSync(fuori, { recursive: true }); let rotto = false;
const riga = (nome, ...t) => console.log(nome.padEnd(20), ...t.filter(Boolean));
// in anteprima manca l'icona
const errore = nome => e => { if (/favicon/.test(e) && !sito) return; rotto = true; riga(nome, "ERRORE", e.slice(0, 300)); };
const tocco = c => c.cmd("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

async function passi(misura, nome, scene) {
  const c = await apri({ ...MISURE[misura], errore: errore(nome) }); if (!scene) await tocco(c);
  for (const p of scene ? [0, 1, 2, 3, 4, 5, 6, 7, 8, "fine", "sotto"] : [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    await c.vai(con(`${scene ? "fermo&" : ""}passo=${{ fine: "8&fine", sotto: "0" }[p] ?? p}`), scene);
    if (p === "sotto") await c.js("document.querySelector('#scrivania').scrollIntoView(),1");
    await pausa(scene ? 450 : 700); writeFileSync(join(fuori, `${nome}-${p}.png`), await c.foto());
    const [lato, giu, posa] = await c.js("[Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), (p => p ? p.scrollHeight - p.clientHeight : 0)(document.querySelector('.passo.qui')), (i => !!i && i.complete && i.naturalWidth > 0)(document.querySelector('.posa.qui img'))]");
    const male = [lato > MISURE[misura].w && `ESCE DI LATO ${lato}`, giu > 1 && `NON CI STA di ${giu} px`, !scene && !posa && "POSA VUOTA", !scene && misura === "stretto" && await c.js("!!window.teatrino") && "LE SCENE SONO PARTITE DA SOLE"].filter(Boolean);
    if (male.length) rotto = true; riga(`${nome}-${p}`, male.join(" · ") || "ok");
  }
  await c.chiudi();
}
async function misure() {
  const nome = "misure", c = await apri({ w: 1440, h: 790, errore: errore(nome) });
  for (const [w, h] of [[1440, 790], [1366, 650], [1280, 720], [1024, 768], [820, 1180], [430, 932], [390, 664], [360, 640]]) {
    await c.cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 }); await c.vai(con("fermo")); await pausa(250);
    await c.js("document.querySelector('#cc-main')?.remove()"); writeFileSync(join(fuori, `${nome}-${w}x${h}.png`), await c.foto());
    const [lato, ...corti] = await c.js("(async () => { const e = [document.documentElement.scrollWidth]; for (let i = 0; i < 9; i++) { const z = document.querySelector('.procedura'); scrollTo({ top: i * (z.offsetHeight - innerHeight) / 8, behavior: 'instant' }); await new Promise(r => setTimeout(r, 120)); const p = document.querySelector('.passo.qui'); e.push(p.scrollHeight - p.clientHeight); } return e; })()");
    if (lato > w) rotto = true;
    riga(`${nome}-${w}x${h}`, lato > w && `ESCE DI LATO ${lato}`, corti.some(x => x > 1) ? `scorre dentro la finestra, px per passo: ${corti.join(" ")}` : "ok");
  }
  await c.chiudi();
}
async function senzaJs(misura) {
  const nome = `nojs-${misura}`, m = MISURE[misura], c = await apri({ ...m, errore: errore(nome) });
  await c.cmd("Emulation.setScriptExecutionDisabled", { value: true }); await c.cmd("Page.navigate", { url: base }); await pausa(1500);
  const { cssContentSize: t } = await c.cmd("Page.getLayoutMetrics");
  writeFileSync(join(fuori, `${nome}.png`), await c.foto({ captureBeyondViewport: true, clip: { x: 0, y: 0, width: t.width, height: t.height, scale: 1 / (m.k ?? 1) } }));
  if (t.width > m.w) rotto = true; riga(nome, t.width > m.w ? `ESCE DI LATO ${t.width}` : "ok", `alta ${Math.round(t.height)} px`); await c.chiudi();
}
async function vivo(misura) {
  const nome = `vivo-${misura}`, c = await apri({ ...MISURE[misura], errore: errore(nome) }); await c.vai(base); await pausa(600);
  const visti = [], lenti = [];
  for (let i = 0; i < 9; i++) {
    visti.push(await c.js("document.querySelector('[data-conta]').textContent.split(' ')[1]"));
    lenti.push(await c.js("new Promise(r => { let n = 0; const da = performance.now(), f = () => { n++; performance.now() - da < 700 ? requestAnimationFrame(f) : r(Math.round(n / 0.7)); }; requestAnimationFrame(f); })"));
    if (i < 8) await c.js("document.querySelector('[data-avanti]').click(),1");
  }
  const manda = v => c.js(`(m => { m.value = '${v}'; document.querySelector('[data-avanti]').click(); return document.querySelector('#nota').textContent; })(document.querySelector('[name=email]'))`), esiti = [await manda("ada")];
  // sul sito un'email giusta farebbe partire un messaggio vero
  if (!sito) { esiti.push(await manda("ada@esempio.it")); esiti.push(await c.js("(document.querySelector('#modulo').classList.add('success'), new Promise(r => setTimeout(() => r(document.querySelector('.passo.qui h2:not([hidden] *)').textContent), 50)))")); }
  if (visti.join("") !== "123456789") { rotto = true; riga(nome, "I PASSI NON VANNO AVANTI"); }
  riga(nome, "passi", visti.join(""), "· fotogrammi al secondo", lenti.join(" "), "·", esiti.join(" · ")); await c.chiudi();
}
async function lento() {
  const nome = "lento", c = await apri({ ...MISURE.stretto, errore: errore(nome) }); await tocco(c);
  await c.cmd("Emulation.setCPUThrottlingRate", { rate: 6 });
  await c.cmd("Page.addScriptToEvaluateOnNewDocument", { source: "window.__b = []; new PerformanceObserver(l => l.getEntries().forEach(e => __b.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true });" });
  const conto = () => c.js("(e => ({ kb: Math.round(e.reduce((s, x) => s + (x.encodedBodySize || 0), 0) / 1024), scene: e.some(x => x.name.includes('teatrino')), blocchi: __b.splice(0).map(b => b[1]) }))(performance.getEntriesByType('resource'))");
  await c.vai(base, false); await pausa(3000); const prima = await conto();
  await c.js("document.querySelector('[data-avanti]').click(),1"); for (let i = 0; i < 200 && !(await c.js("document.documentElement.classList.contains('vivo')")); i++) await pausa(100);
  await pausa(1500); const dopo = await conto();
  if (prima.scene || !dopo.scene) { rotto = true; riga(nome, "LE SCENE ARRIVANO NEL MOMENTO SBAGLIATO"); }
  riga(nome, `prima del tocco ${prima.kb} KB, blocchi in ms ${prima.blocchi.join(" ") || "nessuno"} · dopo ${dopo.kb} KB, blocchi ${dopo.blocchi.join(" ") || "nessuno"}`); await c.chiudi();
}
const PROVE = { scene: () => [passi("largo", "scene-largo", true), passi("stretto", "scene-stretto", true)], pose: () => [passi("stretto", "pose-stretto", false)], misure: () => [misure()], nojs: () => [senzaJs("largo"), senzaJs("stretto")], vivo: () => [vivo("largo"), vivo("stretto")], lento: () => [lento()] };
// i fotogrammi e i blocchi si misurano a macchina libera: vivo e lento vanno dopo le foto, uno per volta
const vuole = p => !scelte || scelte.includes(p);
await Promise.all(["scene", "pose", "misure", "nojs"].filter(vuole).flatMap(p => PROVE[p]()));
for (const p of ["vivo", "lento"].filter(vuole)) await Promise.all(PROVE[p]());
server?.chiudi(); process.exit(rotto ? 1 : 0);
