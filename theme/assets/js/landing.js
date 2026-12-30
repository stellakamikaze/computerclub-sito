// La home: una procedura guidata in nove passi. Il palcoscenico resta fermo e ogni tratto di pagina è un passo,
// quindi si va avanti col pulsante o scorrendo. Le scene coi maghi arrivano dopo (teatrino.min.js): fino a lì,
// con "moto ridotto" sul telefono e senza WebGL si vedono le pose ferme del tema.
// Per le prove: ?passo=N apre un passo, ?fermo tiene la scena in posa, ?fine mostra l'iscrizione riuscita.
(function () {
    "use strict";
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    const SCENE = ["dietro", "soli", "banco", "sbobina", "arturo", "volta", "celestiale", "parterre", "posta"];
    const FONDI = ["#2f86e8", "#1d2a5c", "#ffd34d", "#d93a78", "#cfe6fb", "#081a2b", "#141c5c", "#0f1636", "#e2262b"];
    const ANCORE = { p0: 0, sbobina: 3, arturo: 4, volta: 5, celestiale: 6, parterre: 7, lista: 8 };
    // stavano nella home fino al 29/12/2026, ora sono sulla pagina della sera
    const ALTROVE = ["sera", "deposito", "tema", "pagina"];
    const PROGETTI = {
        sbobina: ["Sbobina", "Trascrive gli audio, gratis"],
        arturo: ["Arturo", "Claude Code in italiano"],
        volta: ["Volta", "Le sessioni in una finestra"],
        celestiale: ["Celestiale", "La TV d'archivio sempre accesa"],
        parterre: ["Parterre", "Il forum degli agenti"]
    };
    // la stessa regola del worker: il browser accetta anche "ada@esempio", una casella vera no
    const EMAIL = /^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[a-z]{2,}$/i;

    const ancora = location.hash.slice(1), metodo = new URLSearchParams(location.search);
    if (ALTROVE.includes(ancora)) { location.replace("/sera/" + location.search + location.hash); return; }

    const passi = $$(".passo"), ULTIMO = passi.length - 1, zona = $(".procedura"), palco = $(".palcoscenico"), guida = $(".guida");
    const pose = $$(".posa:not(.davanti)"), tele = $$(".palcoscenico canvas:not(#davanti)");
    const avanti = $("[data-avanti]"), modulo = $("#modulo"), nota = $("#nota"), dubbio = $(".annulla");
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches, quieto = ridotto || metodo.has("fermo");
    let qui = -1;

    // ── la schermata dei componenti: la stessa per i cinque progetti, cambia la riga accesa e la descrizione
    $$("[data-progetto]").forEach(p => {
        const scheda = document.createElement("div"); scheda.className = "scheda"; scheda.append(...p.childNodes);
        p.innerHTML = `<h2 tabindex="-1">Scegli i componenti</h2><ul class="incavo componenti">${Object.entries(PROGETTI).map(([k, [nome, cosa]]) =>
            `<li><a href="#${k}"${k === p.dataset.progetto ? ' aria-current="true"' : ""}><i aria-hidden="true"><svg viewBox="0 0 14 12"><path d="M1 6l4 4 8-9"/></svg></i><b>${nome}</b><span>${cosa}</span></a></li>`).join("")}</ul>`;
        p.append(scheda);
    });
    $(".avanza").innerHTML = Array.from({ length: 14 }, (_, i) => `<u style="--i:${i}"></u>`).join("");

    // ── i passi
    const alto = () => (zona.offsetHeight - innerHeight) / ULTIMO;
    const vai = n => scrollTo({ top: zona.offsetTop + n * alto(), behavior: "instant" });
    const accese = () => window.teatrino?.accendi(qui ? [SCENE[qui]] : ["dietro", "davanti"], quieto || !SCENE[qui + 1] ? [] : [SCENE[qui + 1]]);
    const fatto = () => !$("[data-dopo]").hidden;
    function tasto() {
        const spedisce = qui === ULTIMO && !fatto() && !!modulo;
        avanti.textContent = qui < ULTIMO ? "Avanti" : !spedisce ? "Fine" : modulo.classList.contains("loading") ? "Un attimo" : "Iscriviti";
        // nell'ultimo passo il tasto del piede è quello del modulo di Ghost, che sta sopra
        if (spedisce) { avanti.type = "submit"; avanti.setAttribute("form", "modulo"); } else { avanti.type = "button"; avanti.removeAttribute("form"); }
    }
    function mostra(n) {
        if (n === qui) return;
        const prima = qui; qui = n;
        for (const strato of [tele, pose]) strato.forEach((e, i) => { e.classList.toggle("prima", i === prima); e.classList.toggle("qui", i === n); });
        $$("#davanti, .posa.davanti").forEach(e => e.classList.toggle("qui", n === 0));
        passi.forEach((p, i) => p.classList.toggle("qui", i === n));
        $$(".nome").forEach(e => e.classList.toggle("qui", +e.dataset.passo === n));
        guida.classList.toggle("apre", n === 0);
        palco.style.setProperty("--fondo", FONDI[Math.max(0, prima)]);
        const nome = passi[n].dataset.progetto;
        if (nome) $$(`.componenti a[href="#${nome}"]`).forEach(a => a.classList.add("visto"));
        $$(".sotto a").forEach(a => a.toggleAttribute("aria-current", a.hash === `#${nome}`));
        $("[data-indietro]").disabled = n === 0;
        $("[data-conta]").textContent = `Passo ${n + 1} di ${passi.length}`;
        $("#titolo").textContent = nome && innerWidth <= 900 ? "Scegli i componenti" : "Installazione del Computer Club";
        tasto(); accese();
        // la posa del passo dopo si scarica adesso, così lo stacco non trova il vuoto
        if (!window.teatrino) { const i = pose[n + 1]?.querySelector("img"); if (i) i.loading = "eager"; }
    }
    const segui = () => mostra(Math.max(0, Math.min(ULTIMO, Math.round((scrollY - zona.offsetTop) / alto()))));
    const titolo = () => passi[qui].querySelector("[tabindex='-1']:not([hidden] *)")?.focus({ preventScroll: true });
    const passa = n => { vai(n); mostra(n); titolo(); };
    addEventListener("scroll", segui, { passive: true }); addEventListener("resize", segui);
    $("[data-indietro]").onclick = () => passa(qui - 1);
    avanti.addEventListener("click", e => {
        if (avanti.type === "submit") return;
        e.preventDefault();
        if (qui === 0) passa(+$("[name=tipo]:checked").value);
        else if (qui < ULTIMO) passa(qui + 1);
        else $("#scrivania").scrollIntoView();
    });
    document.addEventListener("click", e => {
        const a = e.target.closest("a[href^='#']"), n = a && ANCORE[a.hash.slice(1)];
        if (n === undefined || n === null) return;
        e.preventDefault(); history.replaceState(null, "", a.hash); passa(n);
    });

    // ── la mailing list: il modulo lo spedisce Portal di Ghost, che gli mette la classe loading, success o error
    function completa() { $("[data-prima]").hidden = true; $("[data-dopo]").hidden = false; if (window.teatrino) teatrino.stato.festa = true; tasto(); }
    if (modulo) {
        const campo = modulo.elements.email, avviso = testo => { nota.textContent = testo; campo.setAttribute("aria-invalid", "true"); campo.focus({ preventScroll: true }); };
        const NON_VA = "L'iscrizione non è partita. Riprova fra qualche minuto.";
        modulo.noValidate = true;
        // in cattura e sull'antenato: un'email sbagliata si ferma prima di arrivare a Portal
        guida.addEventListener("submit", e => {
            campo.value = campo.value.trim();
            if (EMAIL.test(campo.value)) { campo.removeAttribute("aria-invalid"); return; }
            e.preventDefault(); e.stopPropagation();
            avviso(campo.value ? "Questa email non è scritta bene: controlla la chiocciola e il punto." : "Scrivi la tua email, poi premi Iscriviti.");
        }, true);
        // se Portal non c'è (non ancora arrivato, o bloccato) nessuno ha preso il modulo: niente giro a vuoto
        guida.addEventListener("submit", e => { if (!e.defaultPrevented) { e.preventDefault(); avviso(NON_VA); } });
        let era = "";
        new MutationObserver(() => {
            const ora = ["success", "error", "loading"].find(c => modulo.classList.contains(c)) || "";
            if (ora === era) return; era = ora; tasto();
            if (ora === "success") { completa(); titolo(); } else if (ora === "error") avviso(NON_VA);
        }).observe(modulo, { attributes: true, attributeFilter: ["class"] });
    }

    // ── "Annulla"
    const chiudi = () => { dubbio.classList.remove("qui"); $("[data-annulla]").focus({ preventScroll: true }); };
    $("[data-annulla]").onclick = () => { dubbio.classList.add("qui"); dubbio.querySelector(".primo").focus({ preventScroll: true }); };
    $$("[data-resta]").forEach(b => { b.onclick = chiudi; });
    dubbio.addEventListener("keydown", e => { if (e.key === "Escape") chiudi(); });

    // ── si parte: dal passo dell'indirizzo, o da una finestra della scrivania
    history.scrollRestoration = "manual";
    const sotto = ancora && ANCORE[ancora] === undefined && document.getElementById(ancora);
    if (sotto) { sotto.scrollIntoView(); segui(); } else { const n = +(metodo.get("passo") ?? ANCORE[ancora] ?? 0); vai(n); mostra(n); }
    if (metodo.has("fine")) completa();

    // ── le scene. Su un computer partono a pagina caricata. Un telefono, un tablet o una macchina debole tiene le
    // pose ferme finché la persona non tocca o cambia passo: three.js le bloccherebbe la pagina mentre legge.
    const leggero = matchMedia("(pointer: coarse)").matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
        || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || !!navigator.connection?.saveData;
    const webgl = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
    let chiesto = false;
    function chiama() {
        if (chiesto) return; chiesto = true;
        (window.requestIdleCallback ?? setTimeout)(() => {
            if (!webgl()) return;
            const s = document.createElement("script"); s.src = $("script[data-teatrino]").dataset.teatrino;
            s.onload = () => { if (fatto()) teatrino.stato.festa = true; accese(); };
            document.head.append(s);
        });
    }
    if (!leggero || metodo.has("fermo")) document.readyState === "complete" ? chiama() : addEventListener("load", chiama, { once: true });
    else if (!ridotto) {
        // lo scorrimento si lascia finire: la scena si monta a dito fermo
        let attesa; const poi = () => { clearTimeout(attesa); attesa = setTimeout(chiama, 350); };
        palco.addEventListener("click", poi, { once: true });
        // chi arriva da un link a un passo (#sbobina) si trova già più in basso: quello non è un gesto suo
        const partenza = scrollY;
        addEventListener("scroll", () => { if (Math.abs(scrollY - partenza) > 8 || attesa) poi(); }, { passive: true });
    }
})();
