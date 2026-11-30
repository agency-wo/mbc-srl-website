/* Le due pagine italiane per chi compra: /bolle-glamping/ (strutture ricettive) e
   /igloo-ristoranti/ (ristoranti e bar). Le versioni inglesi le scrive gen-en.mjs.

   PERCHE' GENERATE. Riportano le misure e le capienze del catalogo. Le prendono
   da dati-catalogo.mjs, come /catalogo/, cosi' un numero non puo' essere diverso
   tra due pagine. Il resto del sito italiano e' scritto a mano: se cambia la
   testata o il piede, va cambiato anche qui (come in gen-catalogo.mjs).

   COSA NON DICONO. Il catalogo non indica materiali, resistenza al vento o alla
   neve, permessi o prezzi, quindi nemmeno queste pagine. "Indicativa" accompagna
   ogni capienza, come nel catalogo.

   Uso: node _tools/gen-landing.mjs, poi python _tools/versiona.py. */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MISURE } from "./dati-catalogo.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const HOST = "https://manfrediconcept.it";
const ARR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const WA_GLYPH = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/></svg>`;

const M = Object.fromEntries(MISURE.map((m) => [m.sigla, m]));

function pic(slug, widths, sizes, w, h, alt, extra = 'loading="lazy"') {
  const web = widths.map((x) => `/assets/img/${slug}-${x}.webp ${x}w`).join(", ");
  const jpg = widths.map((x) => `/assets/img/${slug}-${x}.jpg ${x}w`).join(", ");
  const big = widths[widths.length - 1];
  return `<picture><source type="image/webp" srcset="${web}" sizes="${sizes}"><img src="/assets/img/${slug}-${big}.jpg" srcset="${jpg}" sizes="${sizes}" width="${w}" height="${h}" ${extra} decoding="async" alt="${alt}"></picture>`;
}

function header(path, enPath) {
  return `  <header class="site-header">
    <div class="container">
      <a class="logo" href="/" aria-label="MBC SRL, Manfredi Business Concept, home">
        <span class="logo-mark" aria-hidden="true"></span>
        <span class="logo-word" aria-hidden="true"><span class="logo-word__name"></span><span class="logo-word__desc"></span></span>
      </a>
      <nav class="nav" aria-label="Navigazione principale">
        <ul class="nav-menu" id="nav-menu">
          <li><a href="/">Home</a></li>
          <li><a href="/chi-siamo/">Chi siamo</a></li>
          <li><a href="/soluzioni/">Soluzioni</a></li>
          <li><a href="/progetti/">Progetti</a></li>
          <li><a href="/catalogo/">Catalogo</a></li>
          <li><a href="/contatti/">Contatti</a></li>
          <li class="nav-cta-item"><a class="btn" href="/contatti/">Richiedi un preventivo</a></li>
        </ul>
        <div class="nav-side">
          <span class="lang" aria-label="Selezione lingua">
            <a href="${path}" aria-current="true" hreflang="it">IT</a><span class="sep">/</span><a href="${enPath}" hreflang="en">EN</a>
          </span>
          <a class="btn btn--primary btn--sm header-cta" href="/contatti/">Preventivo</a>
          <button class="nav-toggle" aria-label="Apri il menu" aria-controls="nav-menu" aria-expanded="false"><span></span></button>
        </div>
      </nav>
    </div>
  </header>`;
}

const footer = `  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-about">
          <a class="logo" href="/" aria-label="MBC SRL, Manfredi Business Concept, home">
            <span class="logo-mark" aria-hidden="true"></span>
            <span class="logo-word" aria-hidden="true"><span class="logo-word__name"></span><span class="logo-word__desc"></span></span>
          </a>
          <p>Bolle per glamping, percorsi benessere e forniture per il wellness. Trent'anni di esperienza, progetti chiavi in mano su misura.</p>
        </div>
        <div class="footer-col">
          <h3>Naviga</h3>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/chi-siamo/">Chi siamo</a></li>
            <li><a href="/soluzioni/">Soluzioni</a></li>
            <li><a href="/progetti/">Progetti</a></li>
            <li><a href="/catalogo/">Catalogo</a></li>
            <li><a href="/contatti/">Contatti</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Soluzioni</h3>
          <ul>
            <li><a href="/bolle-glamping/">Bolle per glamping</a></li>
            <li><a href="/soluzioni/#chiavi-in-mano">Chiavi in mano</a></li>
            <li><a href="/igloo-ristoranti/">Igloo per ristoranti</a></li>
            <li><a href="/soluzioni/#sauna">Saune &amp; grotte di sale</a></li>
            <li><a href="/soluzioni/#idromassaggio">Idromassaggio &amp; fitness</a></li>
          </ul>
        </div>
        <div class="footer-col footer-contact">
          <h3>Contatti</h3>
          <ul>
            <li><a href="tel:+393338641752">+39 333 864 1752</a></li>
            <li><a href="https://wa.me/393338641752" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a></li>
            <li><strong>Showroom</strong><br>Via Cascine Dighera 2, 10090 Vialfrè (TO)</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>2026</span> Manfredi Business Concept SRL · P.IVA 13274090011<br>Sede legale: Via Vitaliano Donati 17, 10121 Torino (TO)</span>
        <span class="credito">Web design &amp; Development - <a href="https://www.marketingpro-agency.com/" target="_blank" rel="noopener"><span class="credito-testo">MarketingPro Agency</span><img src="/assets/img/brand/marketingpro-credito-100.png" srcset="/assets/img/brand/marketingpro-credito-100.png 1x, /assets/img/brand/marketingpro-credito-200.png 2x, /assets/img/brand/marketingpro-credito-300.png 3x" width="100" height="23" alt="" loading="lazy" decoding="async"></a></span>
        <span><a href="/privacy/">Privacy</a> · <a href="/cookie/">Cookie</a></span>
      </div>
    </div>
  </footer>`;

function waFab(src, msg) {
  return `  <!-- WhatsApp floating button -->
  <a class="wa-fab" href="https://wa.me/393338641752?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" data-wa-source="${src}">
    ${WA_GLYPH}
    <span class="wa-fab__label">Scrivici su WhatsApp &middot; +39 333 864 1752</span>
    <span class="visually-hidden"> (si apre in una nuova finestra)</span>
  </a>`;
}

/* La tabella delle misure. `uso` e' la colonna del catalogo (uso_it), letta da
   dati-catalogo.mjs; la didascalia ripete che la capienza e' indicativa. */
function tabella(caption, label) {
  const righe = MISURE.map((m) => `              <tr>
                <th scope="row">${m.sigla}</th>
                <td>${m.diametro} m</td>
                <td>${m.superficie} m&sup2;</td>
                <td>${m.capienza}</td>
                <td>${m.uso_it}</td>
              </tr>`).join("\n");
  return `        <div class="tab-scroll reveal" role="group" aria-label="${label}" tabindex="0">
          <table class="cat-tab">
            <caption>${caption}</caption>
            <thead>
              <tr>
                <th scope="col">Misura</th>
                <th scope="col">Diametro</th>
                <th scope="col">Superficie</th>
                <th scope="col">Capienza indicativa</th>
                <th scope="col">Uso indicativo</th>
              </tr>
            </thead>
            <tbody>
${righe}
            </tbody>
          </table>
        </div>`;
}

function domande(lista) {
  return lista.map(([q, a]) => `          <h3>${q}</h3>
          <p>${a}</p>`).join("\n");
}

function ld(path, enPath, nome, servizio, descr) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${HOST}/` },
          { "@type": "ListItem", position: 2, name: "Soluzioni", item: `${HOST}/soluzioni/` },
          { "@type": "ListItem", position: 3, name: nome, item: `${HOST}${path}` },
        ],
      },
      {
        "@type": "Service",
        name: servizio,
        description: descr,
        url: `${HOST}${path}`,
        areaServed: "IT",
        provider: { "@id": `${HOST}/#business` },
      },
    ],
  }, null, 2).split("\n").map((r) => "  " + r).join("\n");
}

function head({ title, desc, path, enPath, ogDesc, preload, ldJson }) {
  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <script>document.documentElement.classList.add('js');</script>
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${HOST}${path}">
  <link rel="alternate" hreflang="it" href="${HOST}${path}">
  <link rel="alternate" hreflang="en" href="${HOST}${enPath}">
  <link rel="alternate" hreflang="x-default" href="${HOST}${path}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="MBC">
  <meta property="og:locale" content="it_IT">
  <meta property="og:title" content="${title.replace(" | MBC", "")}">
  <meta property="og:description" content="${ogDesc}">
  <meta property="og:url" content="${HOST}${path}">
  <meta property="og:image" content="${HOST}/assets/img/og-share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/img/brand/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="theme-color" content="#2D4A3A">
  <link rel="preload" href="/assets/fonts/fraunces-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>${preload || ""}
  <link rel="stylesheet" href="/assets/css/styles.css">
  <script type="application/ld+json">
${ldJson}
  </script>
</head>`;
}

const write = (rel, html) => { mkdirSync(join(ROOT, dirname(rel)), { recursive: true }); writeFileSync(join(ROOT, rel), html); };

/* ================================================================
   /bolle-glamping/  (chi compra: agriturismi, camping, hotel)
   ================================================================ */
{
  const path = "/bolle-glamping/", enPath = "/en/glamping-bubbles/";
  const domandeG = [
    ["Quale misura scegliere per una camera?",
      `Per una coppia basta la S, &Oslash; ${M.S.diametro} m. La M, &Oslash; ${M.M.diametro} m, lascia spazio a una suite compatta o a un angolo lounge. La L ospita una suite premium con area relax, mentre la XL è pensata come sala per ristorazione ed eventi.`],
    ["La bolla si affitta anche d'inverno?",
      "Sì, se è climatizzata. Il condizionamento caldo e freddo si sceglie sul volume della cupola, così la camera resta vivibile nei mesi freddi come in piena estate."],
    ["Il bagno deve stare dentro la bolla?",
      "No. Si può prevedere una zona lavabo interna, con acqua calda e scarichi, oppure lasciare gli ospiti ai servizi che la struttura ha già."],
    ["Posso comprare solo la bolla?",
      "Sì. Puoi acquistare la sola fornitura, oppure affidarci il progetto intero, con allestimento e impianti."],
    ["Dove posso vederne una?",
      "Nello showroom di Vialfrè, in provincia di Torino, dove bolle e cupole sono in esposizione. Per organizzare la visita scrivici o chiamaci."],
  ];
  const html = `${head({
    title: "Bolle per glamping: camere trasparenti chiavi in mano | MBC",
    desc: "Bolle trasparenti per glamping in quattro misure, arredate e con gli impianti compresi. Per agriturismi, camping e hotel: sopralluogo e preventivo.",
    ogDesc: "Una camera in più per la tua struttura: la bolla trasparente, in quattro misure, arredata e collegata a luce, acqua e clima.",
    path, enPath,
    preload: `
  <link rel="preload" as="image" type="image/webp" fetchpriority="high"
    href="/assets/img/bolla-glamping-esterni-crepuscolo-1600.webp"
    imagesrcset="/assets/img/bolla-glamping-esterni-crepuscolo-1000.webp 1000w, /assets/img/bolla-glamping-esterni-crepuscolo-1600.webp 1600w"
    imagesizes="100vw">`,
    ldJson: ld(path, enPath, "Bolle per glamping", "Bolle per glamping chiavi in mano",
      "Fornitura e posa di bolle trasparenti per glamping in quattro misure, con allestimento e impianti elettrico, idraulico e di climatizzazione, per agriturismi, camping e hotel."),
  })}
<body class="has-hero">
  <a class="skip-link" href="#main">Salta al contenuto</a>
${header(path, enPath)}

  <main id="main">
    <section class="hero hero--short">
      <div class="hero__media">
        ${pic("bolla-glamping-esterni-crepuscolo", [1000, 1600], "100vw", 1600, 2400, "Bolla glamping al crepuscolo con montagne blu", 'fetchpriority="high" style="object-position:50% 55%"')}
      </div>
      <div class="container hero__inner">
        <span class="eyebrow" style="color:#dfa781">Bolle per glamping</span>
        <h1 class="hero__title">Bolle per glamping per agriturismi, camping e hotel</h1>
        <p class="hero__sub">Una bolla trasparente è una camera in più per la tua struttura. La scegli tra quattro misure; con il chiavi in mano la arrediamo e portiamo dentro corrente, acqua e clima.</p>
        <div class="hero__btns btn-row">
          <a class="btn btn--primary" href="/contatti/">Richiedi un sopralluogo ${ARR}</a>
          <a class="btn btn--light" href="#misure">Le quattro misure</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split split--feature">
          <div class="split__media media-stack reveal">
            ${pic("bolla-glamping-tramonto-letto", [640, 1000], "(max-width:860px) 100vw, 46vw", 1000, 1333, "Bolla su pedana in legno con letto al tramonto")}
            <div class="media-stack__inset">${pic("bolla-interni-letto-notte", [360, 640], "(max-width:860px) 58vw, 20vw", 640, 960, "Interno della bolla con letto matrimoniale illuminato di notte")}</div>
          </div>
          <div class="split__body reveal" data-delay="1">
            <h2>Perché una bolla, in una struttura ricettiva</h2>
            <p>Chi prenota una notte in bolla cerca qualcosa che una camera normale non dà: il letto sotto il cielo, il bosco o le montagne tutto intorno, e la stessa privacy di una stanza. Per un agriturismo, un camping o un hotel è un'unità da proporre in più, sul terreno che già hai.</p>
            <ul class="ticks">
              <li>Camera per due, suite compatta o area relax: dipende dalla misura</li>
              <li>Letto, arredo, tende e luci fanno parte dell'allestimento</li>
              <li>Zona lavabo interna, solo se ti serve</li>
              <li>Si parte anche da una sola bolla, e se ne aggiungono altre collegate da pedane</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="misure">
      <div class="container">
        <div class="section-head reveal">
          <h2>Quattro misure di bolla</h2>
          <p class="lead">I numeri sono quelli del catalogo 2026. La capienza è indicativa: l'allestimento definitivo si dimensiona sul tuo progetto.</p>
        </div>
${tabella("Misure e capienze delle bolle, dal catalogo 2026.", "Tabella delle quattro misure di bolla, scorrevole orizzontalmente")}
        <p class="mt-2 reveal"><a class="link-arrow" href="/catalogo/">Altezze, ingombri e schede complete nel catalogo ${ARR}</a></p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split split--rev">
          <div class="split__media split__media--tall reveal">
            ${pic("bolla-glamping-ora-blu", [800, 1200], "(max-width:860px) 100vw, 50vw", 1200, 1600, "Cupola glamping all'ora blu con vetta alpina sullo sfondo")}
          </div>
          <div class="split__body reveal" data-delay="1">
            <h2>Corrente, acqua e clima fino al letto</h2>
            <p>Senza corrente e senza acqua una bolla resta una tenda. Nel chiavi in mano ce ne occupiamo noi: linea elettrica e luci, condizionamento caldo e freddo e, se vuoi il lavabo, acqua calda e scarichi. A te arriva una camera pronta da affittare.</p>
            <p>La posiamo su una pedana, nel prato, nel bosco o in quota. Prima del preventivo veniamo a vedere il posto: da dove arriva il sole, cosa si vede dal letto, quanto sono vicine le altre camere.</p>
            <div class="mt-2"><a class="link-arrow" href="/soluzioni/#chiavi-in-mano">Cosa comprende il chiavi in mano ${ARR}</a></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint">
      <div class="container">
        <div class="prose faq reveal">
          <h2>Domande sulle bolle per glamping</h2>
${domande(domandeG)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head center reveal">
          <h2>Hai il terreno e l'idea? Partiamo dal sopralluogo</h2>
          <p class="lead" style="margin-inline:auto">Mandaci qualche foto del posto e le misure che hai: ti diciamo quale bolla ci sta e cosa serve per renderla una camera.</p>
          <div class="btn-row mt-2" style="justify-content:center">
            <a class="btn btn--primary" href="/contatti/">Richiedi un preventivo</a>
            <a class="btn btn--ghost" href="/progetti/">Guarda le realizzazioni</a>
          </div>
        </div>
      </div>
    </section>
  </main>

${footer}

${waFab("bolle-glamping", "Buongiorno, vi scrivo dal vostro sito. Vorrei informazioni e un preventivo per delle bolle per glamping.")}

  <script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
  write("bolle-glamping/index.html", html);
}

/* ================================================================
   /igloo-ristoranti/  (chi compra: ristoranti, bar, locali con dehors)
   ================================================================ */
{
  const path = "/igloo-ristoranti/", enPath = "/en/dining-igloos/";
  const domandeR = [
    ["Igloo, bolla o cupola: è la stessa cosa?",
      "Per un ristorante sì: sono nomi diversi per la stessa struttura trasparente. Noi la chiamiamo bolla, e nel catalogo la trovi in quattro misure."],
    ["Si riscalda quando fa freddo?",
      "Sì. Riscaldamento o climatizzazione si scelgono sul volume della cupola e si mettono in progetto fin dall'inizio, insieme alle luci."],
    ["Quanti igloo servono al mio dehors?",
      "Dipende dallo spazio e da quanti coperti vuoi aggiungere. Mandaci le misure del dehors e qualche foto: ti proponiamo quante bolle e di che misura."],
    ["Va bene anche per una cena aziendale o un evento?",
      `Sì. La XL, &Oslash; ${M.XL.diametro} m e capienza indicativa ${M.XL.capienza} persone, è pensata come sala per ristorazione, meeting ed eventi.`],
  ];
  const html = `${head({
    title: "Igloo trasparenti per ristoranti, bar e dehors | MBC",
    desc: "Igloo e cupole trasparenti per il dehors di ristoranti e bar: tavoli all'aperto anche d'inverno, riscaldati e illuminati. Quattro misure.",
    ogDesc: "Il dehors che lavora anche d'inverno: igloo trasparenti riscaldati e illuminati, dal tavolo per due alla sala per eventi.",
    path, enPath,
    ldJson: ld(path, enPath, "Igloo per ristoranti", "Igloo e cupole trasparenti per ristoranti e bar",
      "Fornitura e posa di cupole trasparenti, chiamate anche igloo, per il dehors di ristoranti, bar e hotel, con riscaldamento, climatizzazione e illuminazione previsti in progetto."),
  })}
<body>
  <a class="skip-link" href="#main">Salta al contenuto</a>
${header(path, enPath)}

  <main id="main">
    <section class="page-header">
      <div class="container">
        <span class="eyebrow">Igloo per ristoranti</span>
        <h1>Igloo trasparenti per ristoranti e bar</h1>
        <p class="lead">Molti li chiamano igloo: sono cupole trasparenti che trasformano il dehors in salette riservate, calde e illuminate, da usare anche quando fuori fa freddo.</p>
        <div class="btn-row mt-2">
          <a class="btn btn--primary" href="/contatti/">Richiedi un preventivo ${ARR}</a>
          <a class="btn btn--light" href="#misure">Le misure per il dehors</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split split--feature">
          <div class="split__media media-stack reveal">
            ${pic("bolla-interni-tavolo-cena", [640, 1000], "(max-width:860px) 100vw, 46vw", 1000, 1333, "Tavolo apparecchiato con vino all'interno della bolla")}
            <div class="media-stack__inset">${pic("bolla-interni-aperitivo", [360, 640], "(max-width:860px) 58vw, 20vw", 640, 853, "Aperitivo servito nella bolla con tende chiare")}</div>
          </div>
          <div class="split__body reveal" data-delay="1">
            <h2>Tavoli all'aperto anche in inverno</h2>
            <p>Quando arriva il freddo i tavoli fuori si svuotano e la sala si riempie per prima. Con un igloo il cliente cena all'aperto e al caldo, con il giardino o la piazza attorno, e tu hai coperti in più senza allargare il locale.</p>
            <ul class="ticks">
              <li>Ogni igloo è una saletta: un tavolo, una famiglia, una cena di lavoro</li>
              <li>Caldo e luce decisi prima della posa, non aggiunti dopo</li>
              <li>Si posa su una pedana, in giardino, nel cortile o accanto alla veranda</li>
              <li>Per ristoranti, bar, hotel e agriturismi con uno spazio esterno</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="misure">
      <div class="container">
        <div class="section-head reveal">
          <h2>Dal tavolo per due alla sala da trenta</h2>
          <p class="lead">Le stesse quattro misure del catalogo 2026, lette con gli occhi di chi apparecchia. Le capienze sono indicative e si confermano sul tuo spazio.</p>
        </div>
${tabella("Misure e capienze degli igloo per il dehors, dal catalogo 2026.", "Tabella delle quattro misure di igloo, scorrevole orizzontalmente")}
        <p class="mt-2 reveal"><a class="link-arrow" href="/catalogo/">Le schede di ogni misura nel catalogo ${ARR}</a></p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head reveal">
          <h2>Clima e illuminazione, pensati prima</h2>
          <p>Un igloo freddo d'inverno o buio la sera non si riempie. Per questo riscaldamento, climatizzazione e luci entrano nel progetto insieme alla cupola: sappiamo dove passa la corrente prima di posare la pedana, e il cliente trova la saletta pronta.</p>
          <div class="mt-2"><a class="link-arrow" href="/soluzioni/#chiavi-in-mano">Come lavoriamo chiavi in mano ${ARR}</a></div>
        </div>
      </div>
    </section>

    <section class="section section--tint">
      <div class="container">
        <div class="prose faq reveal">
          <h2>Domande sugli igloo per ristoranti</h2>
${domande(domandeR)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head center reveal">
          <h2>Mandaci le misure del tuo dehors</h2>
          <p class="lead" style="margin-inline:auto">Con lo spazio e qualche foto ti proponiamo quanti igloo, di che misura e come scaldarli.</p>
          <div class="btn-row mt-2" style="justify-content:center">
            <a class="btn btn--primary" href="/contatti/">Richiedi un preventivo</a>
            <a class="btn btn--ghost" href="/catalogo/">Sfoglia il catalogo</a>
          </div>
        </div>
      </div>
    </section>
  </main>

${footer}

${waFab("igloo-ristoranti", "Buongiorno, vi scrivo dal vostro sito. Vorrei informazioni e un preventivo per degli igloo per il dehors del mio locale.")}

  <script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
  write("igloo-ristoranti/index.html", html);
}

console.log("gen-landing: bolle-glamping, igloo-ristoranti");
