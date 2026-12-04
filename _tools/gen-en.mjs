// Generates the English mirror under /en/ (home, about, projects, catalogue, contact, privacy, cookie).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const man = JSON.parse(readFileSync(join(ROOT, "assets", "img", "manifest.json"), "utf8"));
/* Numeri e testi del catalogo: stessi identici della pagina italiana, cosi le
   due lingue non possono divergere. Le altezze delle pagine rese si leggono
   dal manifest scritto da rendi-catalogo.py, mai dedotte. */
import { MISURE, PAGINE, FILTRI, CAPITOLI, PDF, NOTA_TABELLA, testo } from "./dati-catalogo.mjs";
const REND = JSON.parse(readFileSync(join(ROOT, "assets", "img", "catalogo", "manifest.json"), "utf8"));
const altPag = (n) => REND.pagine.find((x) => x.n === n).dims;

const nav = [
  { key: "home", it: "/", en: "/en/", label: "Home" },
  { key: "about", it: "/chi-siamo/", en: "/en/about/", label: "About" },
  { key: "solutions", it: "/soluzioni/", en: "/en/solutions/", label: "Solutions" },
  { key: "projects", it: "/progetti/", en: "/en/projects/", label: "Projects" },
  { key: "catalogue", it: "/catalogo/", en: "/en/catalogue/", label: "Catalogue" },
  { key: "contact", it: "/contatti/", en: "/en/contact/", label: "Contact" },
];
const LOGO = `<span class="logo-mark" aria-hidden="true"></span>`;

/* ---- WhatsApp ---- */
const WA_NUMBER = "393338641752";
const WA_GLYPH = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/></svg>`;
const waHref = msg => `https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent(msg);
const WA_MSG = {
  home: "Hello, I'm writing from your website. I'd like information and a quote for your glamping bubbles.",
  about: "Hello, I'm writing from your website. I'd like information and a quote for a turnkey wellness project.",
  projects: "Hello, I'm writing from your website. I'd like information about one of the projects I saw in your gallery.",
  legal: "Hello, I'm writing from your website. I'd like information about your wellness solutions.",
  solutions: "Hello, I'm writing from your website. I'd like information and a quote for a turnkey glamping project.",
  catalogue: "Hello, I'm writing from your website. I have looked through your 2026 catalogue and would like to know more.",
  bubbles: "Hello, I'm writing from your website. I'd like information and a quote for glamping bubbles.",
  igloos: "Hello, I'm writing from your website. I'd like information and a quote for dining igloos for my venue's terrace.",
};
// `src` = data-wa-source key; pass null to omit the button entirely (contact page)
function waFab(src) {
  if (!src) return "";
  return `  <!-- WhatsApp floating button -->
  <a class="wa-fab" href="${waHref(WA_MSG[src] || WA_MSG.legal)}" target="_blank" rel="noopener noreferrer" data-wa-source="en-${src}">
    ${WA_GLYPH}
    <span class="wa-fab__label">Message us on WhatsApp &middot; +39 333 864 1752</span>
    <span class="visually-hidden"> (opens in a new window)</span>
  </a>
`;
}

function header(cur, opts = {}) {
  const itHref = opts.itHref || nav.find(n => n.key === cur)?.it || "/";
  const enHref = opts.enHref || nav.find(n => n.key === cur)?.en || "/en/";
  const items = nav.map(n => `          <li><a href="${n.en}"${n.key === cur ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join("\n");
  return `  <header class="site-header${opts.solid ? " is-solid" : ""}">
    <div class="container">
      <a class="logo" href="/en/" aria-label="MBC SRL, Manfredi Business Concept, home">${LOGO}<span class="logo-word" aria-hidden="true"><span class="logo-word__name"></span><span class="logo-word__desc"></span></span></a>
      <nav class="nav" aria-label="Main navigation">
        <ul class="nav-menu" id="nav-menu">
${items}
          <li class="nav-cta-item"><a class="btn" href="/en/contact/">Get a quote</a></li>
        </ul>
        <div class="nav-side">
          <span class="lang" aria-label="Language">
            <a href="${itHref}" hreflang="it">IT</a><span class="sep">/</span><a href="${enHref}" aria-current="true" hreflang="en">EN</a>
          </span>
          <a class="btn btn--primary btn--sm header-cta" href="/en/contact/">Get a quote</a>
          <button class="nav-toggle" aria-label="Open menu" aria-controls="nav-menu" aria-expanded="false"><span></span></button>
        </div>
      </nav>
    </div>
  </header>`;
}
const footer = `  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-about">
          <a class="logo" href="/en/" aria-label="MBC SRL, Manfredi Business Concept, home">${LOGO}<span class="logo-word" aria-hidden="true"><span class="logo-word__name"></span><span class="logo-word__desc"></span></span></a>
          <p>Glamping bubbles, wellness paths and supplies for the wellness sector. Thirty years of experience, turnkey projects tailored to you.</p>
        </div>
        <div class="footer-col"><h3>Navigate</h3><ul>
          <li><a href="/en/">Home</a></li><li><a href="/en/about/">About</a></li><li><a href="/en/solutions/">Solutions</a></li><li><a href="/en/projects/">Projects</a></li><li><a href="/en/catalogue/">Catalogue</a></li><li><a href="/en/contact/">Contact</a></li>
        </ul></div>
        <div class="footer-col"><h3>Solutions</h3><ul>
          <li><a href="/en/glamping-bubbles/">Glamping bubbles</a></li><li><a href="/en/solutions/#chiavi-in-mano">Turnkey glamping</a></li><li><a href="/en/dining-igloos/">Dining igloos</a></li><li><a href="/en/solutions/#sauna">Saunas &amp; salt rooms</a></li><li><a href="/en/solutions/#idromassaggio">Hot tubs &amp; fitness</a></li>
        </ul></div>
        <div class="footer-col footer-contact"><h3>Contact</h3><ul>
          <li><a href="tel:+393338641752">+39 333 864 1752</a></li><li><a href="https://wa.me/393338641752" target="_blank" rel="noopener noreferrer">WhatsApp</a></li><li><a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a></li><li><strong>Showroom</strong><br>Via Cascine Dighera 2, 10090 Vialfrè (TO)</li>
        </ul></div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>2026</span> Manfredi Business Concept SRL · VAT 13274090011<br>Registered office: Via Vitaliano Donati 17, 10121 Turin (TO), Italy</span>
        <span class="credito">Web design &amp; Development - <a href="https://www.marketingpro-agency.com/" target="_blank" rel="noopener"><span class="credito-testo">MarketingPro Agency</span><img src="/assets/img/brand/marketingpro-credito-100.png" srcset="/assets/img/brand/marketingpro-credito-100.png 1x, /assets/img/brand/marketingpro-credito-200.png 2x, /assets/img/brand/marketingpro-credito-300.png 3x" width="100" height="23" alt="" loading="lazy" decoding="async"></a></span>
        <span><a href="/en/privacy/">Privacy</a> · <a href="/en/cookie/">Cookie</a></span>
      </div>
    </div>
  </footer>`;

function head({ title, desc, path, itAlt }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <script>document.documentElement.classList.add('js');</script>
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="https://manfrediconcept.it${path}">
  <link rel="alternate" hreflang="it" href="https://manfrediconcept.it${itAlt}">
  <link rel="alternate" hreflang="en" href="https://manfrediconcept.it${path}">
  <link rel="alternate" hreflang="x-default" href="https://manfrediconcept.it${itAlt}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="MBC">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="https://manfrediconcept.it${path}">
  <meta property="og:image" content="https://manfrediconcept.it/assets/img/og-share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/img/brand/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="theme-color" content="#2D4A3A">
  <link rel="preload" href="/assets/fonts/fraunces-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/styles.css">`;
}

/* The business node. Same @id as the IT home deliberately: the 6 Service nodes on
   /en/solutions/ declare it as their provider, and an @id is global, so both
   language homes describing it merge into one entity rather than two. */
const BUSINESS_LD = `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://manfrediconcept.it/#business",
        "name": "MBC",
        "legalName": "Manfredi Business Concept SRL",
        "vatID": "IT13274090011",
        "taxID": "13274090011",
        "description": "Fornitura e realizzazione di bolle e cupole per glamping, dehors per bar e ristoranti, saune da esterno, grotte di sale, vasche idromassaggio e attrezzature fitness. Progetti glamping chiavi in mano, impianti elettrico, idraulico e di climatizzazione compresi.",
        "url": "https://manfrediconcept.it/",
        "telephone": "+393338641752",
        "email": "info@manfrediconcept.it",
        "image": "https://manfrediconcept.it/assets/img/og-share.jpg",
        "logo": "https://manfrediconcept.it/assets/img/brand/logo-full-1200.png",
        "founder": {"@type": "Person", "name": "Massimo Manfredi"},
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Via Vitaliano Donati 17",
          "postalCode": "10121",
          "addressLocality": "Torino",
          "addressRegion": "TO",
          "addressCountry": "IT"
        },
        "areaServed": [
          {"@type": "Country", "name": "Italia"},
          {"@type": "AdministrativeArea", "name": "Piemonte"},
          {"@type": "City", "name": "Torino"}
        ],
        "knowsAbout": ["bolle per glamping", "cupole per glamping", "cupole per bar e ristoranti", "dehors", "glamping chiavi in mano", "saune da esterno", "sauna a botte", "grotte di sale", "vasche idromassaggio da esterno", "attrezzature professionali da palestra", "forniture per centri benessere", "impianto elettrico", "climatizzazione", "impianto idraulico"]
      },
      {
        "@type": "LocalBusiness",
        "@id": "https://manfrediconcept.it/#showroom",
        "name": "MBC · Showroom",
        "branchOf": {"@id": "https://manfrediconcept.it/#business"},
        "description": "Showroom MBC: bolle, cupole e soluzioni benessere in esposizione.",
        "priceRange": "€€€",
        "telephone": "+393338641752",
        "url": "https://manfrediconcept.it/contatti/",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Via Cascine Dighera 2",
          "postalCode": "10090",
          "addressLocality": "Vialfrè",
          "addressRegion": "TO",
          "addressCountry": "IT"
        }
      }
    ]
  }
  </script>`;
const arrow = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
function pic(slug, widths, sizes, cls, w, h, alt, extra = "") {
  const web = widths.map(x => `/assets/img/${slug}-${x}.webp ${x}w`).join(", ");
  const jpg = widths.map(x => `/assets/img/${slug}-${x}.jpg ${x}w`).join(", ");
  const mid = widths[Math.floor(widths.length / 2)] || widths[0];
  return `<picture><source type="image/webp" srcset="${web}" sizes="${sizes}"><img src="/assets/img/${slug}-${mid}.jpg" srcset="${jpg}" sizes="${sizes}" width="${w}" height="${h}" ${extra} decoding="async" alt="${alt}"></picture>`;
}
const write = (rel, html) => { mkdirSync(join(ROOT, dirname(rel)), { recursive: true }); writeFileSync(join(ROOT, rel), html); };

/* ---------------- HOME (/en/) ---------------- */
write("en/index.html", `${head({ title: "MBC | Bubbles, glamping and turnkey outdoor wellness", desc: "MBC designs and supplies glamping bubbles, outdoor saunas, salt rooms and hot tubs. From a single dome to a turnkey wellness project. 30 years on.", path: "/en/", itAlt: "/" })}
${BUSINESS_LD}
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("home")}
  <main id="main">
    <section class="hero">
      <div class="hero__media"><picture>
        <source media="(max-width: 700px)" type="image/webp" srcset="/assets/img/bolla-glamping-insegna-spa-640.webp 640w, /assets/img/bolla-glamping-insegna-spa-800.webp 800w, /assets/img/bolla-glamping-insegna-spa-1086.webp 1086w" sizes="100vw">
        <source media="(max-width: 700px)" type="image/jpeg" srcset="/assets/img/bolla-glamping-insegna-spa-640.jpg 640w, /assets/img/bolla-glamping-insegna-spa-800.jpg 800w, /assets/img/bolla-glamping-insegna-spa-1086.jpg 1086w" sizes="100vw">
        <source type="image/webp" srcset="/assets/img/bolla-glamping-notte-montagne-1200.webp 1200w, /assets/img/bolla-glamping-notte-montagne-1800.webp 1800w, /assets/img/bolla-glamping-notte-montagne-2400.webp 2400w" sizes="100vw">
        <img src="/assets/img/bolla-glamping-notte-montagne-1800.jpg" srcset="/assets/img/bolla-glamping-notte-montagne-1200.jpg 1200w, /assets/img/bolla-glamping-notte-montagne-1800.jpg 1800w, /assets/img/bolla-glamping-notte-montagne-2400.jpg 2400w" sizes="100vw" width="1800" height="2700" fetchpriority="high" decoding="async" alt="Illuminated glamping dome at night in front of the Alps">
      </picture></div>
      <div class="container hero__inner">
        <span class="eyebrow" style="color:#dfa781">MBC · 30 years of wellness</span>
        <h1 class="hero__title">Glamping bubbles &amp; turnkey wellness paths</h1>
        <p class="hero__sub">We design and supply transparent glamping domes, outdoor saunas, salt rooms and hot tubs. From a single bubble to a complete, tailor-made project.</p>
        <div class="hero__btns btn-row">
          <a class="btn btn--primary" href="/en/glamping-bubbles/">Explore the bubbles ${arrow}</a>
          <a class="btn btn--light" href="/en/contact/">Get a quote</a>
        </div>
      </div>
    </section>
    <section class="stat-band"><div class="container section" style="padding-block:clamp(2.6rem,5vw,4rem)"><div class="stat-grid">
      <div class="stat reveal"><b>30</b><span>Years of experience in wellness</span></div>
      <div class="stat reveal" data-delay="1"><b>2</b><span>Options: supply only or turnkey</span></div>
      <div class="stat reveal" data-delay="2"><b>6</b><span>Wellness product lines</span></div>
      <div class="stat reveal" data-delay="3"><b>100%</b><span>Tailor-made projects</span></div>
    </div></div></section>
    <section class="section openings" aria-labelledby="openings-title"><div class="container">
      <div class="openings__head reveal">
        <h2 id="openings-title">Upcoming glamping openings</h2>
        <p class="lead">Four new glamping sites are about to open, from Piedmont to Basilicata.</p>
      </div>
      <ul class="openings__list">
${[["Gildone", "Molise"], ["Pignola", "Basilicata"], ["Colonnella", "Abruzzo"], ["Vialfrè", "Piedmont"]].map(([town, region], i) =>
  `        <li class="opening reveal"${i ? ` data-delay="${i}"` : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg><b>${town}</b><span>${region}</span></li>`).join("\n")}
      </ul>
      <div class="openings__cta reveal">
        <p>Thinking of opening a glamping site too?</p>
        <a class="btn btn--primary" href="/en/contact/">Request a quote</a>
      </div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-head center reveal"><span class="eyebrow">Our solutions</span><h2>From wellness to nature, in one experience</h2>
        <p class="lead" style="margin-inline:auto">Glamping bubbles, saunas, salt rooms, hot tubs and fitness: we supply the equipment or build the entire wellness path, turnkey.</p></div>
      <div class="cards">
        ${card("bolla-glamping-esterni-crepuscolo", "Glamping bubbles", "Transparent domes for living in nature with the comfort of a real room. From a single dome to a village.", "Glamping bubble at dusk among the mountains", "/en/glamping-bubbles/", "Discover", "Discover the glamping bubbles")}
        ${card("vasca-idromassaggio-sauna-giorno", "Turnkey glamping", "Complete wellness paths, with the electrics, climate control and plumbing included.", "Hot tub and barrel sauna on a deck with mountain view", "/en/solutions/#chiavi-in-mano", "What it covers", "What the turnkey option covers")}
        ${card("sauna-botte-ingresso", "Outdoor saunas", "Wooden barrel saunas, built in our own workshop, for regenerating heat even at high altitude.", "Entrance of the wooden barrel sauna", "/en/solutions/#sauna", "Discover", "Discover the outdoor saunas")}
        ${card("grotta-sale-lampada", "Outdoor salt rooms", "Salt-clad rooms to breathe wellness, also as a barrel version installed on a deck.", "Salt lamp in a wooden wellness room", "/en/solutions/#sale", "Discover", "Discover the salt rooms")}
        ${card("vasca-idromassaggio-luci-crepuscolo", "Hot tubs", "Panoramic outdoor hot tubs to relax immersed in the landscape, by day and under the stars.", "Hot tub with string lights and barrel saunas at dusk", "/en/solutions/#idromassaggio", "Discover", "Discover the outdoor hot tubs")}
        ${card("attrezzature-fitness-pergola", "Fitness equipment", "Treadmills, bikes and professional gym equipment, also in an outdoor set-up on decking.", "Professional treadmill on a pergola deck", "/en/solutions/#fitness", "Discover", "Discover the fitness equipment")}
      </div>
    </div></section>
    <section class="section section--tint"><div class="container"><div class="split">
      <div class="split__media split__media--tall reveal">${pic("bolla-interni-letto-notte", [640, 1000], "(max-width:860px) 100vw, 50vw", "", 1000, 1250, "Bubble interior with an illuminated double bed at night", 'loading="lazy"')}</div>
      <div class="split__body reveal" data-delay="1"><span class="eyebrow">About us</span><h2>Thirty years of wellness, now under the stars</h2>
        <p>We started as wellness specialists: beauty centres, solariums and professional supplies. Today MBC specialises in glamping domes and complete wellness paths, with the same craftsmanship as always.</p>
        <ul class="ticks"><li>Three decades of experience in wellness</li><li>Equipment supply only, or a complete project</li><li>Dedicated support from design to installation</li></ul>
        <div class="btn-row mt-2"><a class="btn btn--ghost" href="/en/about/">Our story</a></div></div>
    </div></div></section>
    <section class="section"><div class="container">
      <div class="section-head center reveal"><span class="eyebrow">Turnkey</span><h2>How your turnkey glamping takes shape</h2></div>
      <div class="steps">
        <div class="step reveal"><b></b><h3>Survey</h3><p>We analyse your space and goals, on site or remotely.</p></div>
        <div class="step reveal" data-delay="1"><b></b><h3>Design</h3><p>We lay out bubbles, relax areas and services, tailor-made.</p></div>
        <div class="step reveal" data-delay="2"><b></b><h3>Services &amp; install</h3><p>We handle the electrics, plumbing and climate control, then deliver and install every element.</p></div>
        <div class="step reveal" data-delay="3"><b></b><h3>Wellness</h3><p>Open the doors to your guests and offer unique experiences.</p></div>
      </div>
    </div></section>
    <!-- ===================== WELLNESS ===================== -->
    <section class="section section--green">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Bubbles &amp; wellness</span>
          <h2>Your outdoor space stops being a season</h2>
          <p>The dome holds the snow, the hot tub stays outside in January, the sauna warms up while it snows. It is not only a bubble: it is the wellness circuit around it, and we build that too.</p>
          <ul class="ticks">
            <li>Domes for glamping, outdoor dining and private rooms, heated and climate controlled</li>
            <li>Hot tubs, barrel saunas and salt rooms, outdoor and indoor</li>
            <li>Electrical, plumbing and climate control included, if you choose turnkey</li>
          </ul>
        </div>
      </div>
      <div class="proof-strip proof-strip--wide reveal" role="group" aria-label="Photographs of bubbles and wellness installations" tabindex="0">
        <figure>${pic("cupola-neve-inverno", [360, 640, 1030], "(max-width:1024px) min(62vw, 280px), min(33vw, 600px)", "", 640, 427, "Geodesic dome on the snow under a clear winter sky", 'loading="lazy"')}</figure>
        <figure>${pic("spa-vasche-gemelle-luce-blu", [360, 640, 960], "(max-width:1024px) min(62vw, 280px), min(33vw, 600px)", "", 640, 427, "Two round hot tubs in a spa lit in blue", 'loading="lazy"')}</figure>
        <figure>${pic("vasca-idromassaggio-terrazza-mare", [360, 640, 1280], "(max-width:1024px) min(62vw, 280px), min(33vw, 600px)", "", 640, 427, "Hot tub on a terrace overlooking the beach", 'loading="lazy"')}</figure>
      </div>
      <div class="container">
        <div class="btn-row mt-3 reveal">
          <a class="btn btn--primary" href="/en/solutions/">See all solutions ${arrow}</a>
          <a class="btn btn--light" href="/en/contact/">Get a quote</a>
        </div>
      </div>
    </section>

    <section class="cta-band"><div class="cta-band__media">${pic("bolla-glamping-ora-blu", [800, 1200], "100vw", "", 1200, 1600, "Glamping dome at blue hour with an alpine peak behind", 'loading="lazy"')}</div>
      <div class="container"><h2 class="reveal">Ready to create something extraordinary?</h2>
        <p class="reveal" data-delay="1">Tell us your idea: from a single bubble to a wellness village, we'll find the right tailor-made solution.</p>
        <div class="btn-row reveal" data-delay="2" style="justify-content:center"><a class="btn btn--primary" href="/en/contact/">Get a quote</a><a class="btn btn--light" href="/en/catalogue/">Browse the catalogue</a><a class="btn btn--light" href="tel:+393338641752">Call +39 333 864 1752</a></div>
      </div></section>
  </main>
${footer}
${waFab("home")}
  <script src="/assets/js/main.js" defer></script>
</body></html>`);

// `href` + `cta` let every card carry a distinct accessible name (WCAG 2.4.4)
function card(slug, title, text, alt, href = "/en/projects/", cta = "Discover", aria = "") {
  const label = aria ? ` aria-label="${aria}"` : "";
  return `<article class="card reveal"><div class="card__media">${pic(slug, [640, 1000], "(max-width:520px) 100vw,(max-width:1024px) 50vw,33vw", "", 1000, 750, alt, 'loading="lazy"')}</div>
          <div class="card__body"><h3>${title}</h3><p>${text}</p><a class="link-arrow" href="${href}"${label}>${cta} ${arrow}</a></div></article>`;
}

/* ---------------- ABOUT ---------------- */
write("en/about/index.html", `${head({ title: "About us | 30 years in wellness | MBC", desc: "MBC: thirty years in the wellness sector, today specialising in glamping bubbles and turnkey wellness paths. Discover our story and the two options.", path: "/en/about/", itAlt: "/chi-siamo/" })}
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://manfrediconcept.it/en/"},{"@type":"ListItem","position":2,"name":"About","item":"https://manfrediconcept.it/en/about/"}]}</script>
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("about")}
  <main id="main">
    <section class="hero hero--short"><div class="hero__media">${pic("sauna-botte-ingresso", [1000, 1600], "100vw", "", 1600, 2400, "Entrance of the wooden barrel sauna with a glowing porthole", 'fetchpriority="high" style="object-position:62% 50%"')}</div>
      <div class="container hero__inner"><span class="eyebrow" style="color:#dfa781">About us</span><h1 class="hero__title">Thirty years of wellness,<br>now under the stars</h1>
        <p class="hero__sub">From beauty centres to glamping domes: our story is a journey of care, craftsmanship and passion for wellbeing.</p></div></section>
    <section class="section"><div class="container"><div class="split">
      <div class="split__media media-stack reveal">${pic("grotta-sale-lampada", [640, 1000], "(max-width:860px) 100vw, 46vw", "", 1000, 1250, "Salt lamp in a wooden wellness room", 'loading="lazy"')}
      </div>
      <div class="split__body reveal" data-delay="1"><span class="eyebrow">Our origins</span><h2>Born in the world of wellness</h2>
        <p>For over thirty years we've worked in the wellness sector: wellness centres, solariums and professional supplies for beauty. A journey that taught us what it truly means to care for people and spaces.</p>
        <p>That know-how, made of materials, details and relationships, is today at the heart of every project.</p></div>
    </div></div></section>
    <section class="section section--tint"><div class="container"><div class="split split--feature">
      <div class="split__media media-stack reveal">${pic("bolla-glamping-insegna-spa", [640, 1000], "(max-width:860px) 100vw, 46vw", "", 1000, 1250, "Glamping bubble with a Glamping and Spa sign", 'loading="lazy"')}
        <div class="media-stack__inset">${pic("bolla-glamping-alba-oro", [360, 800], "(max-width:860px) 58vw, 20vw", "", 800, 1067, "Bubble interior with bed and golden sunset light", 'loading="lazy"')}</div>
      </div>
      <div class="split__body reveal" data-delay="1"><span class="eyebrow">The evolution</span><h2>Today, glamping dome specialists</h2>
        <p>We turned our wellness experience into a new specialisation: <strong>glamping bubbles</strong> and complete wellness paths. Transparent domes that become rooms immersed in nature, together with saunas, salt rooms and hot tubs.</p>
        <ul class="ticks"><li>Equipment supply only, for those who already have a project</li><li>Complete turnkey builds, from A to Z</li><li>Craftsmanship in every detail, inside and outside the bubble</li></ul></div>
    </div></div></section>
<!-- founder - media-stack without an inset: it is there to keep 4/5 below 860px -->
<section class="section"><div class="container"><div class="split">
<div class="split__media media-stack reveal">${pic("massimo-manfredi-sopralluogo", [360, 640, 800, 1000], "(max-width:860px) 100vw, 46vw", "", 1000, 1333, "Massimo Manfredi during a site visit at an estate with a stone tower", 'loading="lazy"')}
</div>
<div class="split__body reveal" data-delay="1"><span class="eyebrow">The founder</span><h2>Massimo Manfredi</h2>
<p>Thirty years in the wellness sector: first beauty centres, solariums and professional supplies for beauty, today glamping domes and turnkey wellness projects.</p>
<p>The company carries his name.</p></div>
</div></div></section>
    <section class="section section--green">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">The details</span>
          <h2>The difference shows up close</h2>
          <p>What guests remember isn't the dome: it's the right light in the evening, the stone basin, the flowers along the deck.</p>
        </div>
      </div>
      <div class="proof-strip proof-strip--detail reveal" role="group" aria-label="Close-ups of our finished work" tabindex="0">
        <figure>${pic("dettaglio-lavabo-pietra", [360, 640, 1000], "(max-width:1024px) min(72vw, 320px), min(33vw, 600px)", "", 640, 800, "Detail of the stone washbasin with a candle", 'loading="lazy"')}</figure>
        <figure>${pic("dettaglio-candele-comodino", [360, 640, 1000], "(max-width:1024px) min(72vw, 320px), min(33vw, 600px)", "", 640, 800, "Detail of candles on a wooden nightstand", 'loading="lazy"')}</figure>
        <figure>${pic("dettaglio-fiori", [360, 640, 1000], "(max-width:1024px) min(72vw, 320px), min(33vw, 600px)", "", 640, 800, "Orange blooms along the wooden deck", 'loading="lazy"')}</figure>
      </div>
    </section>

    <section class="section"><div class="container"><div class="section-head center reveal"><span class="eyebrow">Two options, one level of care</span><h2>How we can work together</h2></div>
      <div class="duo">
        <div class="feat reveal"><span class="tag">Option 1</span><h3>Equipment supply</h3><p>Buy individual bubbles and wellness equipment, also with spa and fitness area, and add them to your project. Ideal for those who already have a structure.</p></div>
        <div class="feat reveal" data-delay="1"><span class="tag">Option 2</span><h3>Turnkey project</h3><p>We design and build the entire wellness path: multiple bubbles, relax areas, saunas, hot tubs and services. From survey to installation, we handle it all.</p></div>
      </div></div></section>
    <section class="cta-band"><div class="cta-band__media">${pic("bolla-glamping-notte-montagne", [1200, 1800], "100vw", "", 1800, 2700, "Illuminated glamping dome at night in front of the Alps", 'loading="lazy"')}</div>
      <div class="container"><h2 class="reveal">Let's talk about your project</h2><p class="reveal" data-delay="1">Whether you want a single bubble or a complete wellness path, we're ready to listen.</p>
        <div class="btn-row reveal" data-delay="2" style="justify-content:center"><a class="btn btn--primary" href="/en/contact/">Contact us</a><a class="btn btn--light" href="/en/projects/">See the projects</a></div></div></section>
  </main>
${footer}
${waFab("about")}
  <script src="/assets/js/main.js" defer></script>
</body></html>`);

/* ---------------- PROJECTS ---------------- */
const catLabel = { bolle:"Bubbles", interni:"Interiors", idromassaggio:"Hot tubs", sauna:"Saunas", benessere:"Salt rooms", produzione:"Workshop", fitness:"Fitness" };
const fOrder = ["all","bolle","interni","idromassaggio","sauna","benessere","produzione","fitness"];
const fLabel = { all:"All", ...catLabel };
const inGalleria = man.filter(m => m.gallery !== false);
const byCat = {}; inGalleria.forEach(m => (byCat[m.cat] = byCat[m.cat] || []).push(m));
// `produzione` appended after the interleave - see gen-progetti.mjs for the rationale
const cats = Object.keys(byCat).filter(c => c !== "produzione");
let ordered = [], i = 0, added = true;
while (added) { added = false; for (const c of cats) { if (byCat[c][i]) { ordered.push(byCat[c][i]); added = true; } } i++; }
ordered = ordered.concat(byCat.produzione || []);
const THUMB_SIZES = "(max-width:520px) 46vw, (max-width:860px) 45vw, 30vw";
const gItems = ordered.map(m => {
  const ws = [...m.widths].sort((a, b) => a - b);
  /* w2 ricade su w1 quando la scala ha una sola larghezza. Senza, una sorgente
     stretta produce `slug-undefined.jpg` e `height="NaN"`: nella masonry non c'e'
     aspect-ratio nel CSS, quindi width/height sono l'unica cosa che riserva lo
     spazio, e un NaN e' un salto di layout vero, non un difetto estetico. */
  const [w1, w2 = w1] = ws;
  const mids = ws.filter(w => w >= 1000);
  const fullM = mids.length ? Math.min(...mids) : ws[ws.length - 1];
  const full = ws[ws.length - 1];
  const th = (m.dims && m.dims[w2]) || Math.round(w2 * m.h / m.w);
  const webpS = `/assets/img/${m.slug}-${w1}.webp ${w1}w, /assets/img/${m.slug}-${w2}.webp ${w2}w`;
  const jpgS = `/assets/img/${m.slug}-${w1}.jpg ${w1}w, /assets/img/${m.slug}-${w2}.jpg ${w2}w`;
  return `        <figure class="gallery-item" data-cat="${m.cat}" data-full="/assets/img/${m.slug}-${full}.jpg" data-full-m="/assets/img/${m.slug}-${fullM}.jpg">
          <picture><source type="image/webp" srcset="${webpS}" sizes="${THUMB_SIZES}"><img src="/assets/img/${m.slug}-${w2}.jpg" srcset="${jpgS}" sizes="${THUMB_SIZES}" width="${w2}" height="${th}" loading="lazy" decoding="async" alt="${m.alt_en.replace(/"/g,'&quot;')}"></picture>
          <figcaption>${m.alt_en}</figcaption></figure>`; }).join("\n");
const gFilters = fOrder.map((f, idx) => `        <button class="filter${idx===0?' is-active':''}" data-filter="${f}" aria-pressed="${idx===0}">${fLabel[f]}</button>`).join("\n");
write("en/projects/index.html", `${head({ title: "Projects: glamping bubbles, saunas, hot tubs | MBC", desc: "MBC projects: glamping bubbles, hot tubs, outdoor saunas and salt rooms. Browse the gallery of our wellness installations.", path: "/en/projects/", itAlt: "/progetti/" })}
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://manfrediconcept.it/en/"},{"@type":"ListItem","position":2,"name":"Projects","item":"https://manfrediconcept.it/en/projects/"}]}</script>
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("projects")}
  <main id="main">
    <section class="hero hero--short"><div class="hero__media">${pic("vasca-idromassaggio-notte", [1000, 1600], "100vw", "", 1067, 1600, "Hot tub lit at night with a barrel sauna", 'fetchpriority="high" style="object-position:50% 38%"')}</div>
      <div class="container hero__inner"><span class="eyebrow" style="color:#dfa781">Projects</span><h1 class="hero__title">Installations that speak for themselves</h1>
        <p class="hero__sub">Glamping bubbles, wellness paths, saunas, salt rooms and hot tubs: a selection of our work.</p></div></section>
    <section class="section"><div class="container">
      <div class="filters" role="group" aria-label="Filter projects">
${gFilters}
      </div>
      <div class="masonry" data-gallery>
${gItems}
      </div></div></section>
    <section class="cta-band"><div class="cta-band__media">${pic("bolla-glamping-esterni-crepuscolo", [1000, 1600], "100vw", "", 1600, 2400, "Glamping bubble at dusk with blue mountains", 'loading="lazy"')}</div>
      <div class="container"><h2 class="reveal">Like what you see?</h2><p class="reveal" data-delay="1">We build projects like these tailor-made, from a single bubble to a complete path.</p>
        <div class="btn-row reveal" data-delay="2" style="justify-content:center"><a class="btn btn--primary" href="/en/contact/">Get a quote</a><a class="btn btn--light" href="tel:+393338641752">Call +39 333 864 1752</a></div></div></section>
  </main>
  <div class="lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Projects image gallery">
    <button class="lb-btn lb-close" type="button" aria-label="Close gallery"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <button class="lb-btn lb-prev" type="button" aria-label="Previous image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
    <img class="lightbox__img" src="" alt="">
    <button class="lb-btn lb-next" type="button" aria-label="Next image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
    <p class="lightbox__cap"></p>
  </div>
${footer}
${waFab("projects")}
  <script src="/assets/js/main.js" defer></script>
  <script src="/assets/js/gallery.js" defer></script>
</body></html>`);

/* ---------------- CONTACT ---------------- */
write("en/contact/index.html", `${head({ title: "Contact | Get a quote | MBC", desc: "Contact MBC for glamping bubbles, saunas, salt rooms and hot tubs. Request a quote for your supply or turnkey project.", path: "/en/contact/", itAlt: "/contatti/" })}
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://manfrediconcept.it/en/"},{"@type":"ListItem","position":2,"name":"Contact","item":"https://manfrediconcept.it/en/contact/"}]}</script>
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("contact")}
  <main id="main">
    <section class="hero hero--short"><div class="hero__media">${pic("bolla-glamping-insegna-notte", [1000, 1600], "100vw", "", 1600, 1067, "Glamping sign illuminated at night", 'fetchpriority="high" style="object-position:50% 10%"')}</div>
      <div class="container hero__inner"><span class="eyebrow" style="color:#dfa781">Contact</span><h1 class="hero__title">Let's talk about your project</h1>
        <p class="hero__sub">Tell us your idea: we'll reply with a tailor-made proposal, from a single bubble to a complete wellness path.</p></div></section>
    <section class="section"><div class="container"><div class="contact-grid">
      <div>
        <span class="eyebrow">Request a quote</span><h2 style="margin-bottom:1.4rem">Send us a message</h2>
        <div class="form-success" aria-live="polite">Thank you! Your email client will open with the message ready: just press send. Alternatively, write to <a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a>.</div>
        <form id="contact-form" novalidate>
          <div class="form-row">
            <div class="form-field"><label for="nome">Full name <span class="req">*</span></label><input type="text" id="nome" name="nome" autocomplete="name" required><span class="field-error">Please enter your name.</span></div>
            <div class="form-field"><label for="email">Email <span class="req">*</span></label><input type="email" id="email" name="email" autocomplete="email" required><span class="field-error">Please enter a valid email.</span></div>
          </div>
          <div class="form-row">
            <div class="form-field"><label for="telefono">Phone</label><input type="tel" id="telefono" name="telefono" autocomplete="tel"></div>
            <div class="form-field"><label for="oggetto">I'm interested in <span class="req">*</span></label>
              <select id="oggetto" name="oggetto" required><option value="">Select…</option><option>Turnkey project</option><option>Glamping bubbles</option><option>Bubbles for bars &amp; restaurants</option><option>Other</option></select>
              <span class="field-error">Please choose an option.</span></div>
          </div>
          <div class="form-field"><label for="messaggio">Message <span class="req">*</span></label><textarea id="messaggio" name="messaggio" required></textarea><span class="field-error">Please add a few details.</span></div>
          <div class="hp" aria-hidden="true"><label>Do not fill<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
          <div class="form-field"><label class="checkbox"><input type="checkbox" name="privacy" required><span>I have read the <a href="/en/privacy/">privacy policy</a> and consent to the processing of my data to respond to my request. <span class="req">*</span></span></label><span class="field-error">You must accept to proceed.</span></div>
          <button type="submit" class="btn btn--primary">Send request ${arrow}</button>
          <p class="form-note">Pressing “Send” opens your email client with the message ready. The site stores no data.</p>
        </form>
      </div>
      <aside class="contact-card">
        <div class="info-item"><span class="ico">${WA_GLYPH}</span><div><h3>WhatsApp</h3><a href="${waHref(WA_MSG.legal)}" target="_blank" rel="noopener noreferrer" data-wa-source="en-contact-card">Message us on WhatsApp<span class="visually-hidden"> (opens in a new window)</span></a></div></div>
        <div class="info-item"><span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 11.5a16 16 0 0 0 6 6l1-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/></svg></span><div><h3>Phone</h3><a href="tel:+393338641752">+39 333 864 1752</a></div></div>
        <div class="info-item"><span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span><div><h3>Email</h3><a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a></div></div>
        <div class="info-item"><span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg></span><div><h3>Where we are</h3><p><strong>Showroom</strong><br>Via Cascine Dighera 2, 10090 Vialfrè (TO), Italy</p>
        <p><strong>Registered office</strong><br>Via Vitaliano Donati 17, 10121 Turin (TO), Italy</p>
        <p class="sub">We install across the whole of Italy.</p></div></div>
      </aside>
    </div></div></section>
  </main>
${footer}
${waFab(null)}
  <script src="/assets/js/main.js" defer></script>
  <script src="/assets/js/contact.js" defer></script>
</body></html>`);

/* ---------------- SOLUTIONS (/en/solutions/) ---------------- */
const proofEn = [
  ["produzione-artigiani-misura", "Two craftsmen measuring a barrel sauna in the workshop"],
  ["produzione-telaio-acciaio", "Steel ring frames of a barrel sauna before the timber cladding"],
  ["produzione-panche-interne", "Barrel sauna under construction with steel rings and a fitted bench"],
  ["produzione-scocca-montaggio", "Barrel sauna shell with door frame and interior benches"],
  ["produzione-sauna-finita-porta", "Completed barrel sauna with glass door, in the workshop"],
].map(([slug, alt]) =>
  `          <figure><picture><source type="image/webp" srcset="/assets/img/${slug}-640.webp" sizes="(max-width:1024px) 62vw, 19vw"><img src="/assets/img/${slug}-640.jpg" width="640" height="853" loading="lazy" decoding="async" alt="${alt}"></picture></figure>`
).join("\n");

// one product section: media LEFT by default, RIGHT when `rev`.
// `inset` (optional [slug, alt]) upgrades it to the .media-stack feature split.
/* dims: intrinsic size of the main photo. Defaults to the 4:5 most of these shots
   are; the bar/restaurant pair is 3:4, and declaring the wrong height here would
   reserve the wrong box and shift the layout on load. */
function solSection(id, cls, eyebrow, h2, body, ticks, ctaHref, ctaText, slug, alt, rev, inset, dims = [1000, 1250]) {
  const media = inset
    ? `<div class="split__media media-stack reveal">${pic(slug, [640, 1000], "(max-width:860px) 100vw, 46vw", "", dims[0], dims[1], alt, 'loading="lazy"')}
            <div class="media-stack__inset">${pic(inset[0], [360, 640], "(max-width:860px) 58vw, 20vw", "", 640, 853, inset[1], 'loading="lazy"')}</div>
          </div>`
    : `<div class="split__media split__media--tall reveal">${pic(slug, [640, 1000], "(max-width:860px) 100vw, 50vw", "", dims[0], dims[1], alt, 'loading="lazy"')}</div>`;
  return `    <section class="section${cls}" id="${id}">
      <div class="container">
        <div class="split${inset ? " split--feature" : ""}${rev ? " split--rev" : ""}">
          ${media}
          <div class="split__body reveal" data-delay="1">
            <span class="eyebrow">${eyebrow}</span>
            <h2>${h2}</h2>
            <p>${body}</p>
            <ul class="ticks">
${ticks.map(t => `              <li>${t}</li>`).join("\n")}
            </ul>
            <div class="mt-2"><a class="link-arrow" href="${ctaHref}">${ctaText} ${arrow}</a></div>
          </div>
        </div>
      </div>
    </section>`;
}

write("en/solutions/index.html", `${head({ title: "Solutions: bubbles, saunas, salt rooms and hot tubs | MBC", desc: "Every MBC solution: glamping bubbles, dining igloos, outdoor saunas, salt rooms, hot tubs and gym equipment. Turnkey projects, services included.", path: "/en/solutions/", itAlt: "/soluzioni/" })}
  <script type="application/ld+json">
  {"@context":"https://schema.org","@graph":[
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"Home","item":"https://manfrediconcept.it/en/"},
      {"@type":"ListItem","position":2,"name":"Solutions","item":"https://manfrediconcept.it/en/solutions/"}]},
    {"@type":"ItemList","itemListElement":[
      {"@type":"ListItem","position":1,"item":{"@type":"Service","name":"Turnkey glamping bubbles","url":"https://manfrediconcept.it/en/glamping-bubbles/","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}},
      {"@type":"ListItem","position":2,"item":{"@type":"Service","name":"Turnkey glamping","url":"https://manfrediconcept.it/en/solutions/#chiavi-in-mano","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}},
      {"@type":"ListItem","position":3,"item":{"@type":"Service","name":"Transparent dining igloos and domes for restaurants and bars","url":"https://manfrediconcept.it/en/dining-igloos/","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}},
      {"@type":"ListItem","position":4,"item":{"@type":"Service","name":"Outdoor sauna","url":"https://manfrediconcept.it/en/solutions/#sauna","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}},
      {"@type":"ListItem","position":5,"item":{"@type":"Service","name":"Salt room","url":"https://manfrediconcept.it/en/solutions/#sale","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}},
      {"@type":"ListItem","position":6,"item":{"@type":"Service","name":"Outdoor hot tub","url":"https://manfrediconcept.it/en/solutions/#idromassaggio","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}},
      {"@type":"ListItem","position":7,"item":{"@type":"Service","name":"Professional gym equipment","url":"https://manfrediconcept.it/en/solutions/#fitness","areaServed":"IT","provider":{"@id":"https://manfrediconcept.it/#business"}}}]}
  ]}
  </script>
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("solutions")}
  <main id="main">
    <section class="hero hero--short">
      <div class="hero__media">${pic("bolla-interni-letto-candele", [1000, 1600], "100vw", "", 1600, 2400, "Bed inside the bubble with lit candles", 'fetchpriority="high" style="object-position:50% 42%"')}</div>
      <div class="container hero__inner">
        <span class="eyebrow" style="color:#dfa781">Solutions</span>
        <h1 class="hero__title">Glamping bubbles, saunas and outdoor wellness</h1>
        <p class="hero__sub">Buy the equipment on its own, or let us build the whole glamping project turnkey, with the electrics, climate control and plumbing included.</p>
        <div class="hero__btns btn-row">
          <a class="btn btn--primary" href="#bolle">Explore the bubbles ${arrow}</a>
          <a class="btn btn--light" href="/en/contact/">Get a quote</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head center reveal">
          <span class="eyebrow">What we build</span>
          <h2>A solution for every outdoor space</h2>
          <p class="lead" style="margin-inline:auto">Glamping bubbles, outdoor saunas, salt rooms, hot tubs and gym equipment. Pick a single product, or hand us the whole project, including the services that make it work.</p>
          <div class="jump-row" style="justify-content:center">
            <a class="jump" href="#bolle">Bubbles</a>
            <a class="jump" href="#chiavi-in-mano">Turnkey</a>
            <a class="jump" href="#bar-ristoranti">Bars &amp; restaurants</a>
            <a class="jump" href="#sauna">Saunas</a>
            <a class="jump" href="#sale">Salt rooms</a>
            <a class="jump" href="#idromassaggio">Hot tubs</a>
            <a class="jump" href="#fitness">Fitness</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="bolle">
      <div class="container">
        <div class="split split--feature">
          <div class="split__media media-stack reveal">
            ${pic("bolla-glamping-giorno-bosco", [640, 1000], "(max-width:860px) 100vw, 46vw", "", 1000, 1250, "Glamping bubble by day set in the alpine forest", 'loading="lazy"')}
            <div class="media-stack__inset">${pic("bolla-interni-bagno-notte", [360, 640], "(max-width:860px) 58vw, 20vw", "", 640, 853, "Bubble interior with washbasin area and mountain view", 'loading="lazy"')}</div>
          </div>
          <div class="split__body reveal" data-delay="1">
            <span class="eyebrow">01 &middot; Bubbles</span>
            <h2>Glamping bubbles</h2>
            <p>Panoramic domes that open onto the landscape and give you the comfort of a proper room. We install them on a deck in woodland, meadow or at altitude, working out orientation, view and privacy with you.</p>
            <div class="btn-row mt-2">
              <a class="btn btn--primary" href="/en/glamping-bubbles/">Glamping bubbles: sizes and services</a>
              <a class="btn btn--ghost" href="/en/projects/">See the projects</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band cta-band--cap" id="chiavi-in-mano">
      <div class="cta-band__media">${pic("sauna-botte-vasca-giorno", [1000, 1600], "100vw", "", 1600, 2400, "Barrel sauna and outdoor tub installed on a wooden deck", 'loading="lazy"')}</div>
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Turnkey</span>
          <h2>Turnkey glamping: the bubble, and everything that makes it work</h2>
          <p>A dome sitting on a lawn isn't a room yet. What makes the difference is the services behind it, and on our turnkey projects they're included.</p>
        </div>
        <div class="cap-grid">
          <div class="cap reveal">
            <span class="cico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span>
            <h3>Electrical works</h3>
            <p>A dedicated supply, distribution board, sockets and lighting inside and out, put where they're actually needed: bedside, washbasin, the path outside.</p>
          </div>
          <div class="cap reveal" data-delay="1">
            <span class="cico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2v20M12 6l4-3M12 6 8 3M12 18l4 3M12 18l-4 3M3.5 7l17 10M20.5 7l-17 10"/></svg></span>
            <h3>Climate control</h3>
            <p>Heating and cooling chosen for the volume of the dome, so the bubble works in August and in January.</p>
          </div>
          <div class="cap reveal" data-delay="2">
            <span class="cico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2.7s6 6.4 6 10.3a6 6 0 0 1-12 0c0-3.9 6-10.3 6-10.3z"/></svg></span>
            <h3>Plumbing</h3>
            <p>Water supply, drainage and hot water, connected to your existing network or running standalone where there's nothing to connect to.</p>
          </div>
        </div>
        <div class="cap-foot reveal">
          <p>One point of contact from site visit to handover: we coordinate the electrics, the plumbing and the climate control.</p>
          <a class="btn btn--primary" href="/en/contact/">Get a turnkey quote</a>
        </div>
      </div>
    </section>

${solSection("bar-ristoranti", " section--tint", "02 &middot; Bars &amp; restaurants", "Dining igloos for bars and restaurants",
  "The same dome that becomes a glamping room covers the terrace of a bar or a restaurant: an enclosed, heated, lit space that stretches the outdoor season. You keep serving outside in winter, with the view intact and the same service as the dining room.",
  ["Bubbles and domes for terraces, verandas and outdoor tables in any season", "Private rooms and reserved tables: each dome is a space of its own, for dinners and events"],
  "/en/dining-igloos/", "Dining igloos: sizes and heating", "bolla-interni-tavolo-cena", "Table set with wine inside the bubble", false,
  ["bolla-interni-aperitivo", "Aperitif served in the bubble with light curtains"], [1000, 1333])}

${solSection("sauna", "", "03 &middot; Saunas", "Outdoor saunas: the wooden barrel sauna",
  "The barrel sauna is the most requested outdoor solution: the cylindrical shape cuts the volume you have to heat and the timber holds the warmth. We build them ourselves, on a steel ring frame.",
  ["Barrel saunas for private gardens, agriturismi and hospitality", "Glass door or porthole, benches and backrests already fitted", "Sizes and finishes adjustable, because we make them in-house", "Pairs with a hot tub for the hot-cold circuit"],
  "#produzione", "We build them ourselves, in our workshop", "sauna-botte-esterno-montagne", "Outdoor barrel sauna with a mountain view", false,
  ["sauna-sale-interni", "Sauna interior with a salt block and porthole"])}

    <section class="section section--tint" id="produzione">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Our workshop</span>
          <h2>Our saunas are built in our own workshop, not picked from a catalogue</h2>
          <p>The barrel saunas you see installed, we build: steel rings first, then the timber laid board by board, benches fitted by hand and the glass door hung last.</p>
          <ul class="ticks">
            <li>Steel frames and rings assembled in-house</li>
            <li>Timber selected, worked and finished piece by piece</li>
            <li>Dimensions, openings and finishes adjustable during the build</li>
          </ul>
          <div class="mt-2"><a class="link-arrow" href="/en/contact/">Want to see a sauna being built? Write to us ${arrow}</a></div>
        </div>
        <div class="proof-strip reveal" role="group" aria-label="Stages of production in our workshop" tabindex="0">
${proofEn}
        </div>
      </div>
    </section>

${solSection("sale", "", "04 &middot; Salt rooms", "Salt rooms: wellness you can breathe",
  "A salt room recreates a saline micro-climate in a small, quiet space: salt walls and blocks, warm light, comfortable seating. We also build them inside wooden barrel structures, also known as salt caves.",
  ["Salt-clad rooms, indoor or outdoor", "Feature lighting and seating for relaxation", "Barrel version, installed on a deck like a sauna", "For hotels, wellness centres, agriturismi and private spas"],
  "/en/contact/", "Ask for a proposal", "grotta-sale-interni-botte", "Salt-room interior inside the wooden barrel", true)}

${solSection("idromassaggio", " section--tint", "05 &middot; Hot tubs", "Outdoor hot tubs, with the landscape in front of you",
  "Hot water, jets and an open view: an outdoor hot tub turns a garden into a wellness area, at sunset in August and with cold air on your face in January.",
  ["Tubs for private use and for hospitality", "Deck installation with plumbing and electrics prepared", "Area lighting and access path designed with the tub", "Pairs naturally with an outdoor sauna and relax area"],
  "/en/contact/", "Get a quote", "vasca-idromassaggio-lettini", "Hot tub with sun loungers and a barrel sauna", false)}

${solSection("fitness", "", "06 &middot; Fitness", "Professional gym equipment, indoors and outdoors",
  "We supply professional gym equipment for fitness rooms, hotels and wellness areas. The same equipment can go outside, on a deck or under a pergola.",
  ["Cardio equipment for gyms, hotels and sports centres", "Outdoor set-ups on decking or under a pergola", "Advice on layout, circulation and clearances"],
  "/en/contact/", "Send us your dimensions", "attrezzature-tapis-roulant-outdoor", "Outdoor fitness equipment with an Alpine view", true)}

    <section class="cta-band">
      <div class="cta-band__media">${pic("bolla-glamping-insegna-notte", [1000, 1600], "100vw", "", 1600, 1067, "Glamping sign illuminated at night", 'loading="lazy"')}</div>
      <div class="container">
        <h2 class="reveal">Let's talk about your glamping project</h2>
        <p class="reveal" data-delay="1">Tell us where you want the bubbles: we'll price the whole thing turnkey, services included.</p>
        <div class="btn-row reveal" data-delay="2" style="justify-content:center">
          <a class="btn btn--primary" href="/en/contact/">Get a quote</a>
          <a class="btn btn--light" href="/en/catalogue/">Browse the catalogue</a><a class="btn btn--light" href="tel:+393338641752">Call +39 333 864 1752</a>
        </div>
      </div>
    </section>
  </main>
${footer}
${waFab("solutions")}
  <script src="/assets/js/main.js" defer></script>
</body></html>`);

/* ---------------- BUYER PAGES: /en/glamping-bubbles/ and /en/dining-igloos/ ----------------
   Mirrors of /bolle-glamping/ and /igloo-ristoranti/ (gen-landing.mjs). Sizes and
   capacities come from dati-catalogo.mjs, as on the catalogue, so no figure can
   differ between pages. The catalogue states no material, wind or snow rating,
   permit or price, so neither page does; every capacity stays "indicative". */
const MZ = Object.fromEntries(MISURE.map((m) => [m.sigla, m]));
const enNum = (n) => String(n);
function sizeTable(caption, label) {
  const rows = MISURE.map((m) => `              <tr>
                <th scope="row">${m.sigla}</th>
                <td>${enNum(m.n_diametro)} m</td>
                <td>${enNum(m.n_superficie)} m&sup2;</td>
                <td>${m.capienza_en || m.capienza}</td>
                <td>${m.uso_en}</td>
              </tr>`).join("\n");
  return `        <div class="tab-scroll reveal" role="group" aria-label="${label}" tabindex="0">
          <table class="cat-tab">
            <caption>${caption}</caption>
            <thead>
              <tr>
                <th scope="col">Size</th>
                <th scope="col">Diameter</th>
                <th scope="col">Floor area</th>
                <th scope="col">Indicative capacity</th>
                <th scope="col">Indicative use</th>
              </tr>
            </thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}
const faq = (list) => list.map(([q, a]) => `          <h3>${q}</h3>
          <p>${a}</p>`).join("\n");
function buyerLd(path, name, service, description) {
  return `  <script type="application/ld+json">
  ${JSON.stringify({ "@context": "https://schema.org", "@graph": [
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://manfrediconcept.it/en/" },
      { "@type": "ListItem", position: 2, name: "Solutions", item: "https://manfrediconcept.it/en/solutions/" },
      { "@type": "ListItem", position: 3, name, item: `https://manfrediconcept.it${path}` }] },
    { "@type": "Service", name: service, description, url: `https://manfrediconcept.it${path}`, areaServed: "IT", provider: { "@id": "https://manfrediconcept.it/#business" } },
  ] })}
  </script>`;
}

write("en/glamping-bubbles/index.html", `${head({ title: "Glamping bubbles: transparent rooms, turnkey | MBC", desc: "Transparent glamping bubbles in four sizes, furnished and with the services included. For agriturismi, campsites and hotels: site visit and quote.", path: "/en/glamping-bubbles/", itAlt: "/bolle-glamping/" })}
  <link rel="preload" as="image" type="image/webp" fetchpriority="high" href="/assets/img/bolla-glamping-esterni-crepuscolo-1600.webp" imagesrcset="/assets/img/bolla-glamping-esterni-crepuscolo-1000.webp 1000w, /assets/img/bolla-glamping-esterni-crepuscolo-1600.webp 1600w" imagesizes="100vw">
${buyerLd("/en/glamping-bubbles/", "Glamping bubbles", "Turnkey glamping bubbles", "Supply and installation of transparent glamping bubbles in four sizes, with fit-out, electrics, plumbing and climate control, for agriturismi, campsites and hotels.")}
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("bubbles", { itHref: "/bolle-glamping/", enHref: "/en/glamping-bubbles/" })}
  <main id="main">
    <section class="hero hero--short">
      <div class="hero__media">${pic("bolla-glamping-esterni-crepuscolo", [1000, 1600], "100vw", "", 1600, 2400, "Glamping bubble at dusk with blue mountains", 'fetchpriority="high" style="object-position:50% 55%"')}</div>
      <div class="container hero__inner">
        <span class="eyebrow" style="color:#dfa781">Glamping bubbles</span>
        <h1 class="hero__title">Glamping bubbles for agriturismi, campsites and hotels</h1>
        <p class="hero__sub">A transparent bubble is one more room for your property. You choose from four sizes; on a turnkey project we furnish it and bring power, water and climate control inside.</p>
        <div class="hero__btns btn-row">
          <a class="btn btn--primary" href="/en/contact/">Book a site visit ${arrow}</a>
          <a class="btn btn--light" href="#sizes">The four sizes</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split split--feature">
          <div class="split__media media-stack reveal">
            ${pic("bolla-glamping-tramonto-letto", [640, 1000], "(max-width:860px) 100vw, 46vw", "", 1000, 1333, "Bubble on a wooden deck with bed at sunset", 'loading="lazy"')}
            <div class="media-stack__inset">${pic("bolla-interni-letto-notte", [360, 640], "(max-width:860px) 58vw, 20vw", "", 640, 960, "Bubble interior with an illuminated double bed at night", 'loading="lazy"')}</div>
          </div>
          <div class="split__body reveal" data-delay="1">
            <h2>Why a bubble, for a hospitality business</h2>
            <p>Guests who book a night in a bubble want something an ordinary room can't give them: the bed under the sky, woods or mountains all round, and the privacy of a proper room. For an agriturismo, a campsite or a hotel it's one more unit to sell, on land you already own.</p>
            <ul class="ticks">
              <li>A room for two, a compact suite or a relax area, depending on the size</li>
              <li>Bed, furniture, curtains and lights are part of the fit-out</li>
              <li>An internal washbasin area, only if you need one</li>
              <li>Start with a single bubble and add more, linked by decking</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="sizes">
      <div class="container">
        <div class="section-head reveal">
          <h2>Four bubble sizes</h2>
          <p class="lead">The figures are the ones in the 2026 catalogue. Capacity is indicative: the final layout is sized on your project.</p>
        </div>
${sizeTable("Sizes and capacities of the bubbles, from the 2026 catalogue.", "Table of the four bubble sizes, scrolls horizontally")}
        <p class="mt-2 reveal"><a class="link-arrow" href="/en/catalogue/">Heights, footprints and full specifications in the catalogue ${arrow}</a></p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split split--rev">
          <div class="split__media split__media--tall reveal">${pic("bolla-glamping-ora-blu", [800, 1200], "(max-width:860px) 100vw, 50vw", "", 1200, 1600, "Glamping dome at blue hour with an alpine peak behind", 'loading="lazy"')}</div>
          <div class="split__body reveal" data-delay="1">
            <h2>Power, water and climate right up to the bed</h2>
            <p>Without power or water a bubble is still a tent. On a turnkey project we handle it: the electrical supply and lights, heating and cooling and, if you want a washbasin, hot water and drainage. What you receive is a room ready to let.</p>
            <p>We set it on a deck, in a meadow, a wood or at altitude. Before we quote we come and see the place: where the sun comes from, what you see from the bed, how close the other rooms are.</p>
            <div class="mt-2"><a class="link-arrow" href="/en/solutions/#chiavi-in-mano">What turnkey includes ${arrow}</a></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint">
      <div class="container">
        <div class="prose faq reveal">
          <h2>Questions about glamping bubbles</h2>
${faq([
  ["Which size should I choose for a room?", `For a couple, the S (&Oslash; ${enNum(MZ.S.n_diametro)} m) is enough. The M (&Oslash; ${enNum(MZ.M.n_diametro)} m) leaves room for a compact suite or a lounge corner. The L takes a premium suite with a relax area, while the XL is designed as a room for dining and events.`],
  ["Can the bubble be let in winter too?", "Yes, if it's climate-controlled. Heating and cooling are chosen for the volume of the dome, so the room stays comfortable in the cold months as well as in midsummer."],
  ["Does the bathroom have to be inside the bubble?", "No. You can have an internal washbasin area, with hot water and drainage, or let guests use the facilities your property already has."],
  ["Can I buy just the bubble?", "Yes. You can buy the supply on its own, or hand us the whole project, with fit-out and services."],
  ["Where can I see one?", "In our showroom in Vialfrè, in the province of Turin, where bubbles and domes are on display. To arrange a visit, write to us or call."],
])}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head center reveal">
          <h2>Got the land and the idea? Start with a site visit</h2>
          <p class="lead" style="margin-inline:auto">Send us a few photos of the place and the measurements you have: we'll tell you which bubble fits and what it takes to make it a room.</p>
          <div class="btn-row mt-2" style="justify-content:center">
            <a class="btn btn--primary" href="/en/contact/">Get a quote</a>
            <a class="btn btn--ghost" href="/en/projects/">See the projects</a>
          </div>
        </div>
      </div>
    </section>
  </main>
${footer}
${waFab("bubbles")}
  <script src="/assets/js/main.js" defer></script>
</body></html>`);

write("en/dining-igloos/index.html", `${head({ title: "Dining igloos for restaurants, bars and terraces | MBC", desc: "Transparent dining igloos and domes for restaurant and bar terraces: outdoor tables in winter too, heated and lit. Four sizes.", path: "/en/dining-igloos/", itAlt: "/igloo-ristoranti/" })}
${buyerLd("/en/dining-igloos/", "Dining igloos", "Transparent dining igloos and domes for restaurants and bars", "Supply and installation of transparent domes, also called igloos, for restaurant, bar and hotel terraces, with heating, climate control and lighting designed in.")}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
${header("igloos", { itHref: "/igloo-ristoranti/", enHref: "/en/dining-igloos/" })}
  <main id="main">
    <section class="page-header">
      <div class="container">
        <span class="eyebrow">Dining igloos</span>
        <h1>Transparent dining igloos for restaurants and bars</h1>
        <p class="lead">Many people call them igloos: transparent domes that turn a terrace into small private rooms, warm and lit, that you can use when it's cold outside.</p>
        <div class="btn-row mt-2">
          <a class="btn btn--primary" href="/en/contact/">Get a quote ${arrow}</a>
          <a class="btn btn--light" href="#sizes">Sizes for your terrace</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split split--feature">
          <div class="split__media media-stack reveal">
            ${pic("bolla-interni-tavolo-cena", [640, 1000], "(max-width:860px) 100vw, 46vw", "", 1000, 1333, "Table set with wine inside the bubble", 'loading="lazy"')}
            <div class="media-stack__inset">${pic("bolla-interni-aperitivo", [360, 640], "(max-width:860px) 58vw, 20vw", "", 640, 853, "Aperitif served in the bubble with light curtains", 'loading="lazy"')}</div>
          </div>
          <div class="split__body reveal" data-delay="1">
            <h2>Outdoor tables in winter too</h2>
            <p>When the cold comes, the outside tables empty and the dining room fills first. With an igloo your guests eat outdoors and warm, with the garden or the square around them, and you gain covers without enlarging the venue.</p>
            <ul class="ticks">
              <li>Each igloo is a small room: one table, a family, a business dinner</li>
              <li>Heat and light decided before installation, not added later</li>
              <li>Set on a deck, in the garden, a courtyard or beside the veranda</li>
              <li>For restaurants, bars, hotels and agriturismi with outdoor space</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="sizes">
      <div class="container">
        <div class="section-head reveal">
          <h2>From a table for two to a room for thirty</h2>
          <p class="lead">The same four sizes as the 2026 catalogue, read by someone who lays tables. Capacities are indicative and confirmed on your space.</p>
        </div>
${sizeTable("Sizes and capacities of the dining igloos, from the 2026 catalogue.", "Table of the four igloo sizes, scrolls horizontally")}
        <p class="mt-2 reveal"><a class="link-arrow" href="/en/catalogue/">Every size in detail in the catalogue ${arrow}</a></p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head reveal">
          <h2>Climate and lighting, planned first</h2>
          <p>An igloo that is cold in winter or dark in the evening stays empty. That's why heating, climate control and lights go into the project with the dome: we know where the power runs before the deck goes down, and your guests find the room ready.</p>
          <div class="mt-2"><a class="link-arrow" href="/en/solutions/#chiavi-in-mano">How we work turnkey ${arrow}</a></div>
        </div>
      </div>
    </section>

    <section class="section section--tint">
      <div class="container">
        <div class="prose faq reveal">
          <h2>Questions about dining igloos</h2>
${faq([
  ["Igloo, bubble or dome: is it the same thing?", "For a restaurant, yes: they're different names for the same transparent structure. We call it a bubble, and the catalogue has it in four sizes."],
  ["Is it heated when it's cold?", "Yes. Heating or climate control is chosen for the volume of the dome and built into the project from the start, together with the lights."],
  ["How many igloos does my terrace need?", "It depends on the space and how many covers you want to add. Send us the terrace measurements and a few photos: we'll suggest how many bubbles, and which size."],
  ["Does it work for a business dinner or an event?", `Yes. The XL, &Oslash; ${enNum(MZ.XL.n_diametro)} m with an indicative capacity of ${MZ.XL.capienza_en} people, is designed as a room for dining, meetings and events.`],
])}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head center reveal">
          <h2>Send us your terrace measurements</h2>
          <p class="lead" style="margin-inline:auto">With the space and a few photos we'll suggest how many igloos, which size and how to heat them.</p>
          <div class="btn-row mt-2" style="justify-content:center">
            <a class="btn btn--primary" href="/en/contact/">Get a quote</a>
            <a class="btn btn--ghost" href="/en/catalogue/">Browse the catalogue</a>
          </div>
        </div>
      </div>
    </section>
  </main>
${footer}
${waFab("igloos")}
  <script src="/assets/js/main.js" defer></script>
</body></html>`);

/* ---------------- PRIVACY & COOKIE (EN) ---------------- */
/* Il suffisso e' "| MBC SRL" e non "| MBC" perche' "Cookie Policy | MBC" sta in
   19 caratteri e Google, sotto i 20, riempie il titolo da solo prendendolo dalla
   pagina. La desc e' un argomento e non piu' `title + " of the MBC website."`:
   quella formula dava 33 e 34 caratteri, cioe' una riga di SERP vuota. */
function legal(pathSeg, title, itAlt, bodyHtml, desc) {
  return `${head({ title: title + " | MBC SRL", desc, path: "/en/" + pathSeg + "/", itAlt })}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
${header("", { solid: true, itHref: itAlt, enHref: "/en/" + pathSeg + "/" })}
  <main id="main">
    <section class="page-header"><div class="container"><span class="eyebrow">Legal</span><h1>${title}</h1></div></section>
    <section class="section"><div class="container prose">${bodyHtml}</div></section>
  </main>
${footer}
${waFab("legal")}
  <script src="/assets/js/main.js" defer></script>
</body></html>`;
}
write("en/privacy/index.html", legal("privacy", "Privacy Policy", "/privacy/",
  `<p class="foot-note">Last updated: 1 September 2026 · <em>Contact email address still to be confirmed.</em></p>
   <h2>1. Data controller</h2><p>The data controller is <strong>Manfredi Business Concept SRL</strong> (trading as MBC), VAT 13274090011, registered office at Via Vitaliano Donati 17, 10121 Turin (TO), Italy, showroom at Via Cascine Dighera 2, 10090 Vialfrè (TO), phone <a href="tel:+393338641752">+39 333 864 1752</a>, email <a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a>.</p>
   <h2>2. Data we collect</h2><p>Through the contact form we only collect the data you voluntarily provide: name, email, phone (optional), subject and message. That form is static and stores nothing on our servers: it opens your own mail client.</p>
   <h2>3. Purpose &amp; legal basis</h2><ul><li>To respond to your information and quote requests (Art. 6.1.b GDPR).</li></ul>
   <h2>4. Retention</h2><p>Data is kept for as long as it takes to handle your request and to meet any legal obligation, and is then deleted.</p>
   <h2>5. Recipients</h2><p>If you choose to contact us via <strong>WhatsApp</strong>, the conversation takes place on the infrastructure of WhatsApp Ireland Ltd. (Meta group), which processes the data as an autonomous controller under its own privacy policy. You can always use email or the phone instead.</p>
   <h2>6. Your rights</h2><p>You may exercise the rights under Arts. 15-22 GDPR (access, rectification, erasure, restriction, objection, portability) by writing to <a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a>. You also have the right to lodge a complaint with a supervisory authority, in Italy the Garante per la protezione dei dati personali.</p>
   <h2>7. Cookies</h2><p>See our <a href="/en/cookie/">Cookie Policy</a>.</p>`,
  "Privacy Policy of the MBC website: what data we handle when you get in touch, why, and how long we keep it."));
write("en/cookie/index.html", legal("cookie", "Cookie Policy", "/cookie/",
  `<p class="foot-note">Last updated: 23 July 2026.</p>
   <h2>1. About cookies</h2><p>Cookies are small text files that sites store on your device to make pages work or to collect usage information.</p>
   <h2>2. Cookies used by this site</h2><p>This site is static and, in its current configuration, <strong>installs no profiling or third-party cookies</strong>. Fonts are self-hosted and no scripts, fonts or content are loaded from external services.</p>
   <p>The WhatsApp button shown on the pages is a plain link: no request is made to WhatsApp until you deliberately open it.</p>
   <h2>3. Future services</h2><p>If tools such as maps, video or analytics are added, this policy will be updated and a consent banner shown as required by law.</p>
   <h2>4. Contact</h2><p>Questions? Write to <a href="mailto:info@manfrediconcept.it">info@manfrediconcept.it</a>. See also our <a href="/en/privacy/">Privacy Policy</a>.</p>`,
  "Cookie Policy of the MBC website. The site is static and installs no profiling or third-party cookies."));

/* ---------------- CATALOGUE (/en/catalogue/) ----------------
   Stessa pagina dell'italiana, stessi numeri: vengono entrambe da
   dati-catalogo.mjs, quindi non possono divergere.

   IL PDF E' IN ITALIANO E LA PAGINA LO DICE. E' l'unico punto in cui le due
   lingue non sono equivalenti: la pagina inglese e' tradotta per intero, ma il
   documento che scarichi no. Dirlo accanto al bottone costa una riga; non dirlo
   fa scaricare 9,3 MB a chi si aspettava l'inglese. Le misure, i disegni quotati
   e le fotografie restano leggibili in qualsiasi lingua, ed e' per questo che il
   catalogo si offre lo stesso invece di nasconderlo. */
const catPic = (n, sizes, alt) => {
  const b = `/assets/img/catalogo/catalogo-p${String(n).padStart(2, "0")}`;
  return `<picture>
          <source type="image/webp" srcset="${b}-400.webp 400w, ${b}-800.webp 800w" sizes="${sizes}">
          <img src="${b}-800.jpg" srcset="${b}-400.jpg 400w, ${b}-800.jpg 800w" sizes="${sizes}" width="800" height="${altPag(n)["800"]}" loading="lazy" decoding="async" alt="${alt}">
        </picture>`;
};

const SZ_MIS_EN = "(max-width:560px) 92vw, (max-width:1024px) 46vw, 280px";
const SZ_PAG_EN = "(max-width:560px) 46vw, (max-width:1024px) 30vw, 240px";

const misureEN = MISURE.map((m) => `          <article class="misura reveal">
        ${catPic(m.pagina, SZ_MIS_EN, `Catalogue page for size ${m.sigla}`)}
            <div class="misura__corpo">
              <p class="misura__sigla">${m.sigla}</p>
              <h3>${m.titolo_en}</h3>
              <dl class="misura__dati">
                <div><dt>Diameter</dt><dd>&Oslash; ${m.diametro} m</dd></div>
                <div><dt>Height</dt><dd>${m.altezza} m</dd></div>
                <div><dt>Floor area</dt><dd>${m.superficie} m&sup2;</dd></div>
                <div><dt>Indicative capacity</dt><dd>${m.capienza_en || m.capienza}</dd></div>
              </dl>
              <p class="misura__ingombro">Indicative overall footprint <b>${m.ingombro} m</b></p>
            </div>
          </article>`).join("\n");

const righeEN = MISURE.map((m) => `              <tr>
                <th scope="row">${m.sigla}</th>
                <td>${m.diametro} m</td>
                <td>${m.superficie} m&sup2;</td>
                <td>${m.altezza} m</td>
                <td>${m.capienza_en || m.capienza}</td>
                <td>${m.ingombro} m</td>
                <td>${m.uso_en}</td>
              </tr>`).join("\n");

const filtriEN = FILTRI.map((f, i) =>
  `          <button class="filter${i === 0 ? " is-active" : ""}" data-filter="${f.v}" aria-pressed="${i === 0}">${f.en}</button>`
).join("\n");

const pagineEN = PAGINE.map((p) => {
  const b = `/assets/img/catalogo/catalogo-p${String(p.n).padStart(2, "0")}`;
  return `          <figure class="gallery-item" data-cat="${p.cat}" data-full="${b}-1400.jpg" data-full-m="${b}-800.jpg">
            <picture>
              <source type="image/webp" srcset="${b}-400.webp 400w, ${b}-800.webp 800w" sizes="${SZ_PAG_EN}">
              <img src="${b}-400.jpg" srcset="${b}-400.jpg 400w, ${b}-800.jpg 800w" sizes="${SZ_PAG_EN}" width="400" height="${altPag(p.n)["400"]}" loading="lazy" decoding="async" alt="${p.en}">
            </picture>
            <figcaption>Page ${String(p.n).padStart(2, "0")}</figcaption>
          </figure>`;
}).join("\n");

const ticksEN = CAPITOLI.map((c) => `            <li>${c.en}</li>`).join("\n");

/* Stessi dati strutturati dell'italiana, tradotti. Gli @id non ci sono di
   proposito: questi Product non sono entita' globali del sito, sono l'elenco di
   questa pagina, e due elenchi con lo stesso @id in due lingue si fonderebbero. */
const prodottiEN = MISURE.map((m, i) => ({
  "@type": "ListItem", position: i + 1,
  item: {
    "@type": "Product",
    name: `Bubble ${m.sigla}`,
    description: testo(`${m.titolo_en} Floor area ${m.superficie} m2, indicative capacity ${m.capienza_en || m.capienza} people.`),
    brand: { "@type": "Brand", name: "MBC" },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Diameter", value: m.n_diametro, unitCode: "MTR" },
      { "@type": "PropertyValue", name: "Height", value: m.n_altezza, unitCode: "MTR" },
      { "@type": "PropertyValue", name: "Indicative capacity", value: testo(m.capienza_en || m.capienza) },
    ],
    // Uguale al ramo italiano (gen-catalogo.mjs). Mancava, e i Product delle due
    // lingue avevano forme diverse: stesso prodotto, due schemi.
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      priceSpecification: { "@type": "PriceSpecification", priceCurrency: "EUR", valueAddedTaxIncluded: false },
      areaServed: { "@type": "Country", name: "Italy" },
      seller: { "@id": "https://manfrediconcept.it/#business" },
      url: "https://manfrediconcept.it/en/contact/",
    },
    ...(m.n_superficie ? { additionalType: "https://schema.org/Accommodation" } : {}),
  },
}));

const LD_CAT_EN = `  <script type="application/ld+json">
${JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://manfrediconcept.it/en/" },
      { "@type": "ListItem", position: 2, name: "Catalogue", item: "https://manfrediconcept.it/en/catalogue/" }] },
    { "@type": "ItemList", name: "MBC Bubble collection", itemListElement: prodottiEN },
  ],
}, null, 2).split("\n").map((r) => "  " + r).join("\n")}
  </script>`;

write("en/catalogue/index.html", `${head({
  title: "Transparent dome in four sizes: 2026 catalogue | MBC",
  desc: "The MBC 2026 catalogue as a PDF: the transparent dome in four sizes, with diameter, floor area and capacity, and six wellness lines. Browse or download.",
  path: "/en/catalogue/", itAlt: "/catalogo/",
})}
  <link rel="preload" as="image" type="image/webp" fetchpriority="high"
    href="/assets/img/bolla-glamping-ora-blu-1200.webp"
    imagesrcset="/assets/img/bolla-glamping-ora-blu-800.webp 800w, /assets/img/bolla-glamping-ora-blu-1200.webp 1200w"
    imagesizes="100vw">
${LD_CAT_EN}
</head>
<body class="has-hero">
  <a class="skip-link" href="#main">Skip to content</a>
${header("catalogue")}
  <main id="main">
    <section class="hero hero--short">
      <div class="hero__media">${pic("bolla-glamping-ora-blu", [800, 1200], "100vw", "", 1200, 1600, "Glamping bubble at blue hour with an alpine peak behind", 'fetchpriority="high" style="object-position:50% 42%"')}</div>
      <div class="container hero__inner">
        <span class="eyebrow" style="color:#dfa781">2026 Catalogue</span>
        <h1 class="hero__title">The 2026 catalogue: a transparent dome in four sizes and six wellness lines</h1>
        <p class="hero__sub">Turnkey glamping, dining and hospitality, six wellness lines. Twenty-six pages: browse them below, or take them with you.</p>
        <div class="hero__btns btn-row">
          <a class="btn btn--primary" href="${PDF.href}" download="${PDF.nome}">Download the PDF</a>
          <a class="btn btn--light" href="#browse">Browse the ${PDF.pagine} pages</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Bubble collection</p>
          <h2>Four sizes. Pick the scale.</h2>
          <p class="lead">From an intimate room to a panoramic dining room seating thirty. Here are the figures that tell you straight away which one fits your space.</p>
        </div>
        <div class="misure">
${misureEN}
        </div>
        <p class="mt-2">For a glamping room, see the <a href="/en/glamping-bubbles/">glamping bubbles</a>; for a venue's terrace, the <a href="/en/dining-igloos/">dining igloos</a>.</p>
      </div>
    </section>

    <section class="section section--tint">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Side by side</p>
          <h2>All four, one row each</h2>
        </div>
        <div class="tab-scroll" role="group" aria-label="Comparison table of the four sizes, scrolls horizontally" tabindex="0">
          <table class="cat-tab">
            <caption>Sizes and capacities of the Bubble collection, as published in the 2026 catalogue.</caption>
            <thead>
              <tr>
                <th scope="col">Size</th>
                <th scope="col">Diameter</th>
                <th scope="col">Floor area</th>
                <th scope="col">Height</th>
                <th scope="col">Capacity</th>
                <th scope="col">Footprint</th>
                <th scope="col">Typical use</th>
              </tr>
            </thead>
            <tbody>
${righeEN}
            </tbody>
          </table>
        </div>
        <p class="foot-note mt-2">${NOTA_TABELLA.en}</p>
      </div>
    </section>

    <section class="section" id="browse">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Browse</p>
          <h2>The catalogue, page by page</h2>
          <p class="lead">Tap a page to see it large. No form, no email. The pages below are in Italian, and so is the PDF &mdash; the drawings, dimensions and photographs read in any language.</p>
        </div>
        <div class="filters" role="group" aria-label="Filter the catalogue pages">
${filtriEN}
        </div>
        <div class="cat-pages reveal" data-gallery>
${pagineEN}
        </div>
      </div>
    </section>

    <section class="section section--green">
      <div class="container">
        <div class="split">
          <div class="split__body">
            <p class="eyebrow">What is inside</p>
            <h2>Six chapters, not a leaflet</h2>
            <ul class="ticks">
${ticksEN}
            </ul>
          </div>
          <div class="split__body">
            <h3>Take it with you</h3>
            <p>It is the document we work from with architects and operators when an idea turns into a quote.</p>
            <div class="scarica mt-2">
              <a class="btn btn--primary" href="${PDF.href}" download="${PDF.nome}">Download the catalogue</a>
              <span class="scarica__meta">PDF &middot; ${PDF.pagine} pages &middot; ${PDF.peso} &middot; in Italian</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band"><div class="cta-band__media">${pic("bolla-glamping-luce-notturna", [800, 1200], "100vw", "", 1200, 1600, "Transparent glamping bubble lit at night among the mountains", 'loading="lazy"')}</div>
      <div class="container"><h2 class="reveal">Found the size that fits?</h2><p class="reveal" data-delay="1">Tell us about the space: where it is, who it is for, and how many people it has to hold. We take it from there.</p>
        <div class="btn-row reveal" data-delay="2" style="justify-content:center"><a class="btn btn--primary" href="/en/contact/">Get a quote</a><a class="btn btn--light" href="tel:+393338641752">Call +39 333 864 1752</a></div></div></section>
  </main>
  <div class="lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Catalogue 2026 pages">
    <button class="lb-btn lb-close" type="button" aria-label="Close the gallery"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <button class="lb-btn lb-prev" type="button" aria-label="Previous page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
    <img class="lightbox__img" src="" alt="">
    <button class="lb-btn lb-next" type="button" aria-label="Next page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
    <p class="lightbox__cap"></p>
  </div>
${footer}
${waFab("catalogue")}
  <script src="/assets/js/main.js" defer></script>
  <script src="/assets/js/gallery.js" defer></script>
</body></html>`);

/* La 404 inglese. Non esisteva: chi sbagliava un URL sotto /en/ finiva sulla
   404 italiana, perche' Cloudflare Pages serve quella di radice. Non passa da
   head(), che emette sempre canonical e hreflang: una pagina di errore non deve
   avere ne' l'una ne' gli altri, e deve portare noindex. */
write("en/404.html", `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <script>document.documentElement.classList.add('js');</script>
  <title>Page not found | MBC</title>
  <meta name="description" content="The page you are looking for does not exist any more, or the address is wrong.">
  <link rel="icon" href="/assets/img/brand/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="theme-color" content="#2D4A3A">
  <link rel="stylesheet" href="/assets/css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
${header("", { itHref: "/" })}
  <main id="main">
    <section class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Error 404</span>
          <h1>This page is no longer here.</h1>
          <p>It may be a half-written address, or a page we have taken down. From here you can get back to where you need to be.</p>
        </div>
        <h2 class="h4">Where to pick up again</h2>
        <div class="btn-row mt-3">
          <a class="btn btn--primary" href="/en/">Back to the home page
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
          <a class="btn btn--ghost" href="/en/solutions/">See the solutions</a>
          <a class="btn btn--ghost" href="/en/contact/">Contact us</a>
        </div>
      </div>
    </section>
  </main>
${footer}
  <script src="/assets/js/main.js" defer></script>
</body></html>`);

console.log("wrote EN pages: /en/, /en/about/, /en/projects/ (" + ordered.length + " items), /en/catalogue/ (" + PAGINE.length + " pages), /en/contact/, /en/privacy/, /en/cookie/, /en/404.html");
