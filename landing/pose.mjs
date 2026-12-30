// node landing/pose.mjs [nome,nome]: le pose ferme della home in theme/assets/images/landing/, prese dalle scene vere.
// Si rifanno dopo ogni modifica a una scena, a prepara.mjs fatto. Prima serve l'anteprima: cd strumenti && node anteprima-tema.mjs ..
// `anteprima` è l'immagine che WhatsApp e gli altri mostrano accanto al link.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { apri, pausa, servi } from "./cromo.mjs";

const DOVE = join(dirname(fileURLToPath(import.meta.url)), "../theme/assets/images/landing"), soli = process.argv[2]?.split(",");
const SCENE = ["dietro", "soli", "banco", "sbobina", "arturo", "volta", "celestiale", "parterre", "posta"];
const dopo = SCENE.slice(1).map((nome, i) => [nome, i + 1]);
// [misure, coda del nome, [[scena, passo]], altezza oltre cui si cancella]. Su computer "davanti" tiene solo le mani sul bordo
// della finestra: il mago in basso a sinistra è ancorato al fondo dello schermo, e una posa ancorata in alto lo sbaglierebbe.
const GIRI = [
  [{ w: 2560, h: 1100 }, "", [["dietro", 0], ["davanti", 0]], 300],
  [{ w: 768, h: 1024 }, "-tavoletta", [["dietro", 0], ["davanti", 0]]],
  [{ w: 390, h: 844, k: 2 }, "-telefono", [["dietro", 0], ["davanti", 0]]],
  [{ w: 1920, h: 1080 }, "", dopo],
  [{ w: 500, h: 844, k: 1.5 }, "-telefono", dopo]
];
mkdirSync(DOVE, { recursive: true });
const server = await servi(); let rotto = false;
const salva = (nome, dati) => { writeFileSync(join(DOVE, nome), dati); console.log(nome.padEnd(28), Math.round(dati.length / 1024), "KB"); };
// le pose che questo giro sta per scrivere possono mancare ancora
const errore = e => { if (/favicon|images\/landing\//.test(e)) return; rotto = true; console.log("ERRORE", e.slice(0, 300)); };

async function giro([misure, coda, lista, taglio]) {
  const quali = lista.filter(([nome]) => !soli || soli.includes(nome)); if (!quali.length) return;
  const c = await apri({ ...misure, errore });
  for (const [nome, passo] of quali) {
    await c.vai(`${server.url}?fermo&passo=${passo}`); await pausa(150);
    const dati = await c.js(`(() => { const da = document.querySelector('canvas[data-scena="${nome}"]'), a = document.createElement("canvas"); a.width = da.width; a.height = da.height;
      const g = a.getContext("2d"); g.drawImage(da, 0, 0); ${taglio && nome === "davanti" ? `g.clearRect(0, ${taglio}, a.width, a.height);` : ""}
      return a.width > 300 ? a.toDataURL("image/webp", 0.86) : ""; })()`);
    if (dati) salva(`${nome}${coda}.webp`, Buffer.from(dati.split(",")[1], "base64")); else errore(`${nome}${coda}: la scena è vuota`);
  }
  await c.chiudi();
}
async function anteprima() {
  if (soli && !soli.includes("anteprima")) return;
  const c = await apri({ w: 1412, h: 741, k: 0.85, errore });   // 1200x630, con la scena rimpicciolita perché il mago grande ci stia
  const css = ".palcoscenico{min-height:0}.sotto,.piede,.chiede,.scelte,#cc-main{display:none!important}.guida.apre{top:300px;height:372px;width:900px;margin-left:-290px}.apre .passo{padding:44px 34px 0 96px}.guida .barra{padding-left:56px}.guida h1{font-size:6rem;white-space:nowrap}.apre .detto{font-size:2rem;line-height:1.3;margin-top:30px}";
  await c.cmd("Page.addScriptToEvaluateOnNewDocument", { source: `document.addEventListener("DOMContentLoaded", () => { if (!document.querySelector(".guida")) return; const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.head.append(s); document.querySelector('.apre .detto').textContent = document.querySelector('meta[name=description]').content.split('. ')[0] + '.'; })` });
  await c.vai(`${server.url}?fermo`); await c.js("dispatchEvent(new Event('resize')); teatrino.accendi(['dietro', 'davanti'])"); await pausa(400);
  salva("anteprima.jpg", await c.foto({ format: "jpeg", quality: 86 })); await c.chiudi();
}
await Promise.all([giro(GIRI[0]).then(() => giro(GIRI[2])), giro(GIRI[1]).then(anteprima), giro(GIRI[3]), giro(GIRI[4])]);
server.chiudi(); process.exit(rotto ? 1 : 0);
