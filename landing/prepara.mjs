// node landing/prepara.mjs: mette insieme le scene in un file solo, theme/assets/js/teatrino.min.js, che landing.js carica quando serve.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "../strumenti/node_modules/esbuild/lib/main.js";
const QUI = dirname(fileURLToPath(import.meta.url));
// gli avatar di Parterre entrano nel file come dati
const { metafile } = await build({ entryPoints: [join(QUI, "teatrino.js")], bundle: true, format: "iife", minify: true, outfile: join(QUI, "../theme/assets/js/teatrino.min.js"), legalComments: "none", loader: { ".jpg": "dataurl" }, logOverride: { "empty-import-meta": "silent" }, metafile: true });
console.log("teatrino.min.js", Math.round(Object.values(metafile.outputs)[0].bytes / 1024), "KB");
