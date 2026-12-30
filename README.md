# Il sito del Computer Club

> **In English.** This is the website of Computer Club, a weekly meetup in Milan for people who use computers. The home page is a nineties-style setup wizard in nine steps, with low-poly wizards that act out each step in three.js. It is a [Ghost](https://ghost.org) theme: this repository holds the theme, the source of the 3D scenes, and the scripts that build and test them. Code is MIT. The documentation is in Italian.

**In linea su [computerclub.stellakamikaze.org](https://computerclub.stellakamikaze.org).** Un progetto del Computer Club, che si trova una sera alla settimana a Milano per mettere le mani su macchine e software.

![La prima schermata: una finestra anni novanta, "Installazione del Computer Club", con quattro maghi intorno](docs/schermate/apertura.webp)

La home è fatta come la procedura guidata che installava i programmi negli anni novanta. Si va avanti coi pulsanti o scorrendo, e in nove passi si legge chi siamo, che cosa facciamo e quali progetti portiamo avanti. In inglese quella procedura si chiama *wizard*, mago, e a ogni passo dei maghi recitano una scena diversa.

Il sito è un tema per [Ghost](https://ghost.org), il programma libero con cui lo pubblichiamo e raccogliamo le iscrizioni. Qui ci sono il tema, i sorgenti delle scene in 3D e gli script che le costruiscono e le provano.

## Indice

- [Schermate](#schermate)
- [Come funziona](#come-funziona)
- [Provarlo sul tuo computer](#provarlo-sul-tuo-computer)
- [Cambiare una scena](#cambiare-una-scena)
- [Usarlo per il tuo club](#usarlo-per-il-tuo-club)
- [Com'è fatto il repository](#comè-fatto-il-repository)
- [Che cosa non c'è, e perché](#che-cosa-non-cè-e-perché)
- [Contribuire](#contribuire)
- [Licenze](#licenze)

## Schermate

Il secondo passo spiega perché il club esiste: uno da solo parla col computer che gli dà ragione, poi arrivano gli altri.

![Chi siamo: quattro maghi esultano intorno a un computer, sotto la luna](docs/schermate/chi-siamo.webp)

Ogni progetto ha una scena sua. In quella di Sbobina la voce entra nel registratore e il nastro esce dalla stampante, già scritto.

![Sbobina: un mago parla al microfono, il registratore a bobine gira e la stampante tira fuori il testo](docs/schermate/sbobina.webp)

![Arturo: un mago apre gli schedari e ridà la memoria a un computer](docs/schermate/arturo.webp)

![Volta: una maga dirige un'orchestra di computer, e uno alza il cartello Tocca a te!](docs/schermate/volta.webp)

![Celestiale: una parete di televisioni accese sullo stesso canale](docs/schermate/celestiale.webp)

![Parterre: tre agenti chiacchierano sul palco di un teatro e un mago chiede Posso dire una cosa?](docs/schermate/parterre.webp)

L'ultimo passo è l'iscrizione alla mailing list. Quando l'iscrizione riesce, la finestra scrive "Installazione completata" e i maghi festeggiano.

![Installazione completata: i maghi festeggiano mentre il computer spara buste](docs/schermate/iscrizione.webp)

Sotto la procedura c'è una scrivania con i temi di cui parliamo, le regole, il colophon e i numeri usciti, cioè gli inviti e i resoconti delle sere, pubblicati come i numeri di una rivista.

![La scrivania: le finestre coi temi, i numeri, le regole del club e il colophon](docs/schermate/scrivania.webp)

Le altre pagine hanno un aspetto diverso, da rivista stampata.

![La pagina di un numero, col testo di prova dell'anteprima](docs/schermate/numero.webp)

Sul telefono la finestra scende e la scena sta sopra.

<p>
<img src="docs/schermate/telefono-apertura.webp" width="30%" alt="Sul telefono: la prima schermata, coi maghi affacciati sopra la finestra">
<img src="docs/schermate/telefono-celestiale.webp" width="30%" alt="Sul telefono: il passo di Celestiale">
<img src="docs/schermate/telefono-mailing-list.webp" width="30%" alt="Sul telefono: l'iscrizione alla mailing list">
</p>

## Come funziona

**La pagina si legge anche senza le scene.** I testi stanno nell'HTML del tema (`theme/home.hbs`). Con JavaScript diventano nove passi, senza JavaScript restano uno sotto l'altro.

**Ogni scena ha una posa ferma.** È una fotografia della scena stessa, in `theme/assets/images/landing/`, e si vede finché il browser non ha caricato [three.js](https://threejs.org), la libreria che disegna in 3D. Su un telefono, un tablet o un computer con poca memoria le scene partono solo dopo il primo tocco, perché montarle blocca la pagina per un momento mentre la persona sta leggendo. Chi ha chiesto al suo sistema di ridurre i movimenti vede le scene ferme.

**Un solo motore disegna tutto.** `landing/teatrino.js` usa un unico renderer di three.js, cioè la parte che trasforma la scena in immagine, e lo passa da un riquadro all'altro della pagina, a 30 fotogrammi al secondo. Prepara la scena che si vede e quella dopo, così il passo successivo è già pronto.

**I maghi stanno dietro alla finestra vera.** Nella prima schermata la finestra è una parte normale della pagina, in HTML, e i maghi sono in 3D. La scena legge dalla pagina dove sta il bordo della finestra, così i maghi ci appoggiano sopra le mani. Le mani, e il mago più grande che sugli schermi larghi sta davanti a tutti, li disegna una seconda tela messa sopra la finestra.

**I maghi sono scritti nel codice.** Maghi, computer, televisioni e sipario sono fatti di scatole, coni e cilindri, quindi non c'è nessun modello 3D da scaricare. Ogni pezzo ha dietro una copia nera appena più grande, che fa da contorno. Le scene con three.js pesano 736 KB, circa 210 compresse.

**Il modulo d'iscrizione è quello di Ghost.** L'indirizzo email lo riceve Ghost. `landing.js` legge soltanto se l'iscrizione è riuscita, e in quel caso mostra la schermata finale.

## Provarlo sul tuo computer

Serve [Node.js](https://nodejs.org) 22.13 o successivo. Ghost non serve: uno script riempie il tema con dati finti e scrive le pagine in `anteprima/`.

```sh
git clone https://github.com/stellakamikaze/computerclub-sito.git
cd computerclub-sito/strumenti
npm install
node anteprima-tema.mjs ..
cd ..
python3 -m http.server 8793 --bind 127.0.0.1
```

Poi apri http://127.0.0.1:8793/anteprima/home.html. Nella stessa cartella ci sono `iscriviti.html`, `numero.html` ed `errore.html`. L'iscrizione alla mailing list in anteprima non parte, perché manca Ghost.

Nell'indirizzo della home puoi aggiungere `?passo=4` per aprire un passo (si conta da zero), `?fermo` per tenere la scena in posa e `?passo=8&fine` per vedere l'iscrizione riuscita.

## Cambiare una scena

Le scene stanno in `landing/scene.js` e `landing/scene-progetti.js`. Ognuna è una funzione che costruisce gli oggetti e ne restituisce un'altra, chiamata a ogni fotogramma col tempo in secondi. Un mago si muove dandogli una posa:

```js
m.posa({ x: -0.55, giro: 0.85, bocca: 0.4, rabbia: 0.1, dAlza: 2.6 });
```

L'elenco dei valori sta in `POSA`, dentro `social/anima/teatro.js`. Dopo una modifica:

```sh
node landing/prepara.mjs                  # unisce le scene in theme/assets/js/teatrino.min.js
cd strumenti && node anteprima-tema.mjs .. && cd ..
node landing/pose.mjs                     # rifà le pose ferme
node landing/foto.mjs foto                # fotografa ogni passo e lancia le prove
```

`pose.mjs` e `foto.mjs` usano Chrome: se non sta al suo posto su macOS, scrivi il percorso nella variabile `CHROME`. `foto.mjs` guarda la home da computer e da telefono, in otto misure di finestra, senza JavaScript e col processore rallentato. Dice se un testo non sta nella finestra, se qualcosa esce di lato e se in console c'è un errore.

## Usarlo per il tuo club

Comprimi la cartella `theme/` in uno zip e caricala in Ghost 6, da Settings, Theme. Prima cambia queste cose, che parlano di noi:

- **I testi e i progetti** in `theme/home.hbs`, e l'elenco `PROGETTI` in `theme/assets/js/landing.js`.
- **Titolo e descrizione** per chi condivide il link, in `theme/landing.hbs`.
- **Il colophon** in `theme/partials/colophon.hbs` e in fondo a `theme/home.hbs`. I link a `/sera/`, al calendario e a `/privacy/` portano a pagine che in questo repository non ci sono.
- **Nome e contatto** in `theme/package.json`.

## Com'è fatto il repository

| Cartella | Che cosa c'è |
|---|---|
| `theme/` | il tema di Ghost: le pagine, i fogli di stile, i caratteri, le pose ferme e le scene già unite in un file |
| `landing/` | le scene della home, lo script che le unisce e quelli che le fotografano e le provano |
| `social/anima/` | il mago, gli oggetti e gli effetti, nati per i nostri video e riusati qui |
| `strumenti/` | l'anteprima del tema senza Ghost, e i pacchetti che servono alle scene |

I nomi di file, funzioni e variabili sono in italiano, come i testi.

## Che cosa non c'è, e perché

- **I resoconti delle sere.** Quelli pubblici si leggono sul sito. Trascrizioni, appunti e nomi di chi viene non escono.
- **Il programma che gestisce le sere**: la pagina con la data, "Ci sarò", le proposte e gli inviti nel calendario. È un Worker di Cloudflare che tratta i dati di chi si iscrive, e per ora resta privato.
- **I nostri video.** I maghi sono nati lì, e il codice che li disegna è in `social/anima/`. I copioni e le voci restano fuori.
- **Il riquadro dei cookie e gli strumenti di misura del sito vero.** Questa copia non registra niente di chi la visita.
- **La storia delle modifiche.** Il sito si sviluppa in un archivio privato, e qui arriva una copia ripulita.

## Contribuire

Se trovi un errore, una scena che si vede male sul tuo telefono o una frase che non si capisce, apri una segnalazione e scrivi con quale dispositivo e browser. Per il codice, prima di mandare una modifica lancia `node landing/foto.mjs foto`. Le modifiche accettate entrano nella copia di sviluppo e tornano qui con l'aggiornamento dopo.

Un difetto di sicurezza non va in una segnalazione pubblica: usa "Report a vulnerability" nella scheda Security del repository.

E se stai a Milano, vieni: la [prossima sera](https://computerclub.stellakamikaze.org/sera/) è sempre sul sito.

## Licenze

- **Codice**: [MIT](LICENSE). Il tema parte dalla struttura di Source, della Ghost Foundation, anche lui MIT (`theme/LICENSE`).
- **Testi, maghi, scene e immagini**: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it), citando il Computer Club.
- **Archivo**: SIL Open Font License (`theme/assets/fonts/Archivo-OFL.txt`).
- **Departure Mono**: la sua licenza sta in `theme/assets/fonts/DepartureMono-LICENSE.txt`.
- **three.js**, che sta dentro `theme/assets/js/teatrino.min.js`: MIT, [LICENZA-THREE.txt](LICENZA-THREE.txt).
