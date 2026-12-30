// Anteprima del tema Ghost del club senza Ghost: Handlebars con i soli helper che il tema usa e
// dati finti. Scrive le pagine in <progetto>/anteprima/.
// Uso, dalla cartella strumenti/ dopo `npm install`:
//   node anteprima-tema.mjs ..   poi   python3 -m http.server 8793 --bind 127.0.0.1   dalla cartella del progetto
//   e apri http://127.0.0.1:8793/anteprima/home.html
import Handlebars from "handlebars";
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const P = process.argv[2];
const T = join(P, "theme");
const hb = Handlebars.create();
const leggi = f => readFileSync(join(T, f), "utf-8");
for (const f of readdirSync(join(T, "partials"))) hb.registerPartial(f.replace(/\.hbs$/, ""), leggi(join("partials", f)));

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
hb.registerHelper("asset", p => `/theme/assets/${p}`);
hb.registerHelper("ghost_head", () => "");
hb.registerHelper("ghost_foot", () => "");
hb.registerHelper("meta_title", () => "Computer Club");
hb.registerHelper("body_class", () => "home-template");
hb.registerHelper("post_class", () => "post");
hb.registerHelper("content", function () { return new hb.SafeString(this.html || ""); });
hb.registerHelper("reading_time", function () { return "un minuto di lettura"; });
hb.registerHelper("img_url", (u) => u);
hb.registerHelper("pagination", () => "");
hb.registerHelper("date", function (opts) {
  const d = new Date(this.published_at || Date.now()), f = opts.hash.format;
  return f === "YYYY-MM-DD" ? d.toISOString().slice(0, 10) : f === "YYYY" ? String(d.getFullYear()) : `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
});
hb.registerHelper("foreach", function (lista, opts) { return (lista || []).map(x => opts.fn(x)).join(""); });
hb.registerHelper("get", function (_, opts) { return opts.fn(this, { blockParams: [DATI.posts.slice(0, 1)] }); });
hb.registerHelper("match", function (a, b, c, opts) {
  if (typeof b === "object") return a ? b.fn(this) : b.inverse(this);       // {{#match valore}}
  if (typeof c === "object") return a === b ? c.fn(this) : c.inverse(this); // {{#match a b}}
  return (b === ">" ? a > c : a === c) ? opts.fn(this) : opts.inverse(this);
});
hb.registerHelper("is", function (_, opts) { return opts.inverse(this); });
hb.registerHelper("post", function (opts) { return opts.fn(this.post); });

const DATI = {
  posts: [
    { url: "/n-2/", title: "Claude Code e Arturo, installati insieme", published_at: "2026-10-19T19:00:00Z", primary_tag: { name: "N.2" } },
    { url: "/n-1/", title: "Quattro parole dell'intelligenza artificiale", published_at: "2026-10-05T19:00:00Z", primary_tag: { name: "N.1" } }
  ]
};
const PAGINE = {
  home: ["home.hbs", { posts: DATI.posts }],
  iscriviti: ["page-iscriviti.hbs", { post: { title: "Una mailing list per chi ha un computer", custom_excerpt: "Una email prima di ogni sera, con la data e il luogo, e un resoconto scritto dopo. Il Computer Club è una sera alla settimana a Milano: niente biglietti, niente relatori, il livello lo detta chi sa meno." } }],
  numero: ["post.hbs", { post: { ...DATI.posts[1], custom_excerpt: "Il sommario di un numero di prova.", html: "<p>Qui va il testo di un numero, scritto nell'editor di Ghost.</p><h2>Un titolo dentro il testo</h2><p>E un altro paragrafo, con <strong>una parola in evidenza</strong>.</p>" } }],
  errore: ["error.hbs", { statusCode: 404 }]
};

const dati = { "@site": { url: "", members_enabled: true } };
mkdirSync(join(P, "anteprima"), { recursive: true });
const layout = Object.fromEntries(["default", "landing"].map(n => [n, hb.compile(leggi(`${n}.hbs`))]));
for (const [nome, [file, ctx]] of Object.entries(PAGINE)) {
  const testo = leggi(file), quale = testo.match(/^\{\{!<\s*(\w+)\}\}/)[1];
  const corpo = hb.compile(testo.replace(/^\{\{!<\s*\w+\}\}\s*/, ""))(ctx, { data: { site: dati["@site"] } });
  writeFileSync(join(P, `anteprima/${nome}.html`), layout[quale]({ body: corpo }, { data: { site: dati["@site"] } }));
}
console.log("scritte:", Object.keys(PAGINE).join(", "));
