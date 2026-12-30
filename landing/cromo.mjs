// I pezzi comuni di pose.mjs e foto.mjs: un server per l'anteprima del tema e un Chrome senza finestra guidato via CDP.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const PROGETTO = join(dirname(fileURLToPath(import.meta.url)), ".."), ANTEPRIMA = "/anteprima/home.html";
const TIPI = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
export const pausa = ms => new Promise(r => setTimeout(r, ms));

/** Serve il progetto su una porta libera. `csp` è la regola di sicurezza da provare, uguale a quella del sito. */
export async function servi(csp) {
  const server = createServer((q, r) => {
    const file = join(PROGETTO, normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)));
    try { const dati = readFileSync(file); r.writeHead(200, { "content-type": TIPI[extname(file)] ?? "application/octet-stream", ...(csp && { "content-security-policy": csp }) }); r.end(dati); } catch { r.writeHead(404); r.end(); }
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}${ANTEPRIMA}`, chiudi: () => server.close() };
}

/** Apre Chrome. Dà cmd (CDP), js (valuta un'espressione, anche una promessa), vai (apre e aspetta le scene), foto, chiudi. */
export async function apri({ w, h, k = 1, mobile = false, errore = () => {} }) {
  const casa = mkdtempSync(join(tmpdir(), "landing-"));
  const chrome = spawn(process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${casa}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const porta = await new Promise((r, no) => { let t = ""; chrome.stderr.on("data", d => { t += d; const m = t.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) r(m[1]); }); chrome.on("exit", () => no(new Error("Chrome non parte: " + t.slice(0, 300)))); });
  let pagina; while (!(pagina = (await fetch(`http://127.0.0.1:${porta}/json`).then(r => r.json())).find(p => p.type === "page"))) await pausa(50);
  const ws = new WebSocket(pagina.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let n = 0; const attese = new Map();
  ws.onmessage = m => {
    const d = JSON.parse(m.data), p = d.params;
    if (d.id) { attese.get(d.id)?.(d.result ?? { errore: d.error }); attese.delete(d.id); }
    else if (d.method === "Runtime.exceptionThrown") errore(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && p.type === "error") errore(p.args.map(a => a.description ?? a.value).join(" "));
    else if (d.method === "Log.entryAdded" && p.entry.level === "error") errore(`${p.entry.text} ${p.entry.url ?? ""}`);
  };
  const cmd = (method, params = {}) => new Promise(r => { attese.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async e => (await cmd("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
  for (const d of ["Runtime", "Page", "Log", "Network"]) await cmd(`${d}.enable`);
  await cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: k, mobile });
  return {
    cmd, js,
    /** `scene`: aspetta che i maghi siano montati; altrimenti basta la pagina caricata. */
    async vai(url, scene = true) {
      await cmd("Page.navigate", { url: "about:blank" }); await cmd("Page.navigate", { url });
      const pronta = scene ? "/vivo|senza-3d/.test(document.documentElement.className)" : "document.readyState === 'complete' && location.href !== 'about:blank'";
      for (let i = 0; i < 200 && !(await js(pronta)); i++) await pausa(50);
      if (!(await js(pronta))) errore(`la pagina non è pronta dopo 10 secondi: ${url}`);
      if (scene && await js("document.documentElement.classList.contains('senza-3d')")) errore("le scene non partono (senza-3d)");
    },
    foto: async (opz = {}) => Buffer.from((await cmd("Page.captureScreenshot", { format: "png", ...opz })).data, "base64"),
    async chiudi() { ws.close(); const uscito = new Promise(r => chrome.on("exit", r)); chrome.removeAllListeners("exit"); chrome.kill(); await Promise.race([uscito, pausa(1500)]); rmSync(casa, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
  };
}
