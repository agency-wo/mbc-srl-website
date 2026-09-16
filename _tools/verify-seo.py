"""Gate SEO per manfrediconcept.it. Sola lettura: non scrive e non corregge niente.

    python _tools/verify-seo.py

Portato da kun/_tools/verify.py, che a sua volta discende da MINA RANK/.build/verify.py.
Due differenze deliberate rispetto al padre:

  1. L'HOST NON E' SCRITTO QUI DENTRO. Si legge dalla canonical di index.html
     (il trucco sta in flysystem.io/tools/verify.py:67-72). Il giorno in cui il
     sito cambia dominio questo file non va toccato.

  2. IL SITO E' BILINGUE. kun girava su un sito monolingua e falliva alla sola
     presenza di "hreflang". Qui hreflang e' obbligatorio, reciproco e deve
     risolvere su disco: i controlli sulle lingue sono ripresi da
     Census Properties/_tools/verify.py:1246.

PERCHE' ESISTE. Prima di questo file NIENTE nella toolchain controllava i
metadati SEO: non la canonical, non la lunghezza di title e description, non
l'unicita' dell'h1, non la validita' del JSON-LD, non lo scarto fra sitemap e
pagine. Tutto quello che era giusto lo era a mano, e niente lo difendeva da una
regressione. L'unico gate vero era versiona.py, che guarda le impronte degli
asset.

IL SUO COLLAUDO SONO OTTO DIFETTI. Questo file e' stato scritto PRIMA di
correggerli, e sulla pagina di oggi deve fallire su tutti e otto. Un gate
scritto dopo le correzioni non dimostra niente: passerebbe comunque.

    1  due <meta name="robots"> in contraddizione        -> check 9
    2  entita' HTML dentro una stringa JSON-LD           -> check 10
    3  nodo inglese che punta a un URL italiano          -> check 11
    4  stesso @id dichiarato con payload diversi         -> check 12
    5  href="#" segnaposto (34 link social)              -> check 13
    6  additionalType presente in IT e assente in EN     -> check 14
    7  salto di livello nei titoli (h1 -> h3)            -> check 15
    8  manca /en/404.html                                -> check 16

Ogni check e' numerato e nominato: un errore si ritrova qui dentro dal numero.
"""
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"_tools", "_source", "node_modules", ".git", ".wrangler"}

# I due alberi. La chiave e' il codice lingua, il valore il prefisso dell'URL.
TREES = {"it": "", "en": "en"}

# Valori del cliente, in un posto solo. Sono gli unici dati specifici del sito
# in tutto il file: il resto si ricava dalle pagine.
PHONE_DISPLAY = "+39 333 864 1752"
PHONE_E164 = "+393338641752"
EMAIL = "info@manfrediconcept.it"
VAT = "13274090011"

findings = []


def fail(page, msg):
    findings.append(f"{page}: {msg}")


# ---------------------------------------------------------------- host

def read_host():
    """L'host si legge dalla canonical della home, non si scrive qui."""
    src = (ROOT / "index.html").read_text(encoding="utf-8")
    m = re.search(r'<link rel="canonical" href="(https?://[^/"]+)', src)
    if not m:
        raise SystemExit("  ! index.html non ha una canonical assoluta: impossibile ricavare l'host")
    return m.group(1)


HOST = read_host()

pages = sorted(
    p for p in ROOT.rglob("*.html")
    if not (set(p.relative_to(ROOT).parts) & SKIP_DIRS)
)


def url_of(p):
    rel = p.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def tree_of(rel):
    return "en" if rel == "en/404.html" or rel.startswith("en/") else "it"


def rel_file(href):
    """Un href site-absolute -> file su disco. None se esterno o solo ancora."""
    if not href or href.startswith(("http:", "https:", "mailto:", "tel:", "data:", "#", "//")):
        return None
    path = href.split("#")[0].split("?")[0]
    if not path:
        return None
    if not path.startswith("/"):
        return "REL:" + path
    p = ROOT / path.lstrip("/")
    return p / "index.html" if path.endswith("/") else p


class Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags, self.text_parts, self.ids = [], [], set()
        self.stack, self.headings = [], []
        self.in_ld = False
        self.h1, self._h1_buf = [], None
        self._h_buf, self._h_lvl = None, None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        self.stack.append(tag)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_ld = True
        if re.fullmatch(r"h[1-6]", tag):
            self._h_lvl, self._h_buf = int(tag[1]), []
        if tag == "h1":
            self._h1_buf = []

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if self.stack and self.stack[-1] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_ld = False
        if re.fullmatch(r"h[1-6]", tag) and self._h_buf is not None:
            self.headings.append((self._h_lvl, " ".join("".join(self._h_buf).split())))
            self._h_buf = self._h_lvl = None
        if tag == "h1" and self._h1_buf is not None:
            self.h1.append(" ".join("".join(self._h1_buf).split()))
            self._h1_buf = None
        if self.stack and self.stack[-1] == tag:
            self.stack.pop()

    def handle_data(self, data):
        if self.in_ld:
            return
        if self._h1_buf is not None:
            self._h1_buf.append(data)
        if self._h_buf is not None:
            self._h_buf.append(data)
        if self.stack and self.stack[-1] not in ("script", "style"):
            self.text_parts.append(data)


def strip_comments(s):
    return re.sub(r"<!--.*?-->", "", s, flags=re.S)


def walk_nodes(obj):
    """Ogni nodo con un @type, a qualsiasi profondita'.

    Non basta leggere il primo livello di @graph: su questo sito i Product
    stanno dentro ItemList.itemListElement[].item, e una versione precedente di
    questo file non li vedeva affatto. Il check 14 passava senza guardare niente,
    che e' il modo peggiore di passare.
    """
    if isinstance(obj, dict):
        if "@type" in obj:
            yield obj
        for v in obj.values():
            yield from walk_nodes(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from walk_nodes(v)


# Raccolte che si valutano solo alla fine, quando tutte le pagine sono lette.
titles, descs = {}, {}
page_urls = set()
id_payloads = {}          # @id -> {rel: payload json}
product_shapes = {}       # tree -> set of key tuples
alternates = {}           # rel -> {lang: href}
seen_trees = set()

for p in pages:
    rel = p.relative_to(ROOT).as_posix()
    raw = p.read_text(encoding="utf-8")
    src = strip_comments(raw)
    url = url_of(p)
    tree = tree_of(rel)
    seen_trees.add(tree)
    is404 = rel.endswith("404.html")
    if not is404:
        page_urls.add(HOST + url)
    c = Collector()
    c.feed(src)
    text = " ".join(" ".join(c.text_parts).split())

    # 1. un solo h1
    if len(c.h1) != 1:
        fail(rel, f"check 1: atteso un <h1>, trovati {len(c.h1)}")

    # 2. title: lunghezza e unicita' dentro il proprio albero
    m = re.search(r"<title>(.*?)</title>", src, re.S)
    title = html.unescape(m.group(1).strip()) if m else ""
    if not (20 <= len(title) <= 60):
        fail(rel, f"check 2: title lungo {len(title)} (vuole 20-60): {title!r}")
    key = (tree, title)
    if key in titles:
        fail(rel, f"check 2: title duplicato, gia' su {titles[key]}")
    titles[key] = rel

    # 3. description
    md = re.search(r'<meta name="description" content="(.*?)"', src)
    desc = html.unescape(md.group(1)) if md else ""
    if not is404:
        if not (70 <= len(desc) <= 155):
            fail(rel, f"check 3: description lunga {len(desc)} (vuole 70-155)")
        dkey = (tree, desc)
        if dkey in descs:
            fail(rel, f"check 3: description duplicata, gia' su {descs[dkey]}")
        descs[dkey] = rel

    # 4. canonical autoreferenziale
    mc = re.search(r'<link rel="canonical" href="(.*?)"', src)
    if not is404:
        if not mc:
            fail(rel, "check 4: canonical mancante")
        elif mc.group(1) != HOST + url:
            fail(rel, f"check 4: canonical {mc.group(1)} != {HOST + url}")

    # 5. Open Graph
    if not is404:
        og = dict(re.findall(r'<meta property="(og:[a-z:_]+)" content="(.*?)"', src))
        for k in ("og:type", "og:title", "og:description", "og:url", "og:image", "og:locale"):
            if k not in og:
                fail(rel, f"check 5: manca {k}")
        if og.get("og:url") and og["og:url"] != HOST + url:
            fail(rel, "check 5: og:url diverso dalla canonical")
        if og.get("og:image"):
            f = rel_file(og["og:image"].replace(HOST, ""))
            if not (isinstance(f, Path) and f.exists()):
                fail(rel, f"check 5: og:image non esiste su disco: {og['og:image']}")
        if 'name="twitter:card"' not in src:
            fail(rel, "check 5: twitter:card mancante")

    # 6. il JSON-LD si apre
    blocks, chunks = [], re.findall(
        r'<script type="application/ld\+json">(.*?)</script>', src, re.S)
    for chunk in chunks:
        try:
            blocks.append(json.loads(chunk))
        except Exception as e:
            fail(rel, f"check 6: JSON-LD non si apre: {e}")
    nodes = [n for b in blocks for n in walk_nodes(b)]

    # 7. immagini: alt, width, height
    for tag, a in c.tags:
        if tag != "img":
            continue
        s = a.get("src", "")
        if "alt" not in a:
            fail(rel, f"check 7: <img> senza alt: {s}")
        # Un <img src=""> e' il segnaposto del lightbox, riempito da gallery.js a
        # runtime. Non ha ancora un'immagine, quindi non puo' dichiararne le
        # dimensioni, e chiedergliele sarebbe un falso positivo permanente.
        if s and (not a.get("width") or not a.get("height")):
            fail(rel, f"check 7: <img> senza width/height: {s}")

    # 8. link e asset risolvono
    for tag, a in c.tags:
        cands = []
        if tag in ("a", "link"):
            cands.append(a.get("href"))
        if tag in ("script", "img", "source", "iframe", "video"):
            cands.append(a.get("src"))
            for ss in (a.get("srcset"), a.get("imagesrcset")):
                if ss:
                    cands += [x.strip().split(" ")[0] for x in ss.split(",")]
        if tag == "link" and a.get("imagesrcset"):
            cands += [x.strip().split(" ")[0] for x in a["imagesrcset"].split(",")]
        for h in cands:
            if not h:
                continue
            if h.startswith("#"):
                if h != "#" and h[1:] not in c.ids:
                    fail(rel, f"check 8: ancora {h} senza id corrispondente")
                continue
            f = rel_file(h)
            if f is None or isinstance(f, str):
                continue
            if not f.exists():
                fail(rel, f"check 8: link o asset rotto: {h}")

    # ---- DIFETTO 1 ----
    # 9. un solo <meta name="robots"> per pagina
    robots_metas = re.findall(r'<meta name="robots" content="([^"]*)"', src)
    if len(robots_metas) > 1:
        fail(rel, f"check 9: {len(robots_metas)} <meta name=robots> nella stessa head: {robots_metas}")
    if is404 and not any("noindex" in r for r in robots_metas):
        fail(rel, "check 9: la 404 deve portare noindex")

    # ---- DIFETTO 2 ----
    # 10. nessuna entita' HTML dentro il JSON-LD. Le entita' NON vengono decodificate
    #     dentro application/ld+json: Google legge la stringa letterale.
    for chunk in chunks:
        for ent in set(re.findall(r"&[a-zA-Z]+;|&#\d+;", chunk)):
            fail(rel, f"check 10: entita' HTML {ent} dentro il JSON-LD, va scritta in UTF-8")

    # ---- DIFETTO 3 ----
    # 11. gli URL dei nodi DI PAGINA restano nel proprio albero.
    #
    #     Non vale per l'entita' condivisa. #business e #showroom sono una sola
    #     azienda dichiarata con un solo @id (check 12), quindi hanno un solo
    #     payload e un solo url canonico, che per un'azienda italiana e' quello
    #     italiano. Chiedere a quel nodo un url /en/ vorrebbe dire due payload
    #     per lo stesso @id, cioe' esattamente il difetto 4. I due controlli si
    #     contraddicevano finche' questo non ha smesso di guardare i nodi
    #     dell'entita'.
    ENTITA_CONDIVISA = ("#business", "#showroom")
    if tree == "en":
        for b in blocks:
            for n in walk_nodes(b):
                if str(n.get("@id", "")).endswith(ENTITA_CONDIVISA):
                    continue
                for k in ("url", "item"):
                    v = n.get(k)
                    if not isinstance(v, str) or not v.startswith(HOST):
                        continue
                    path = v[len(HOST):]
                    if path != "/" and not path.startswith("/en/"):
                        fail(rel, f"check 11: nodo inglese {n.get('@type')} che punta a un URL italiano: {path}")

    # ---- DIFETTO 4 ---- (raccolta; il confronto e' in fondo)
    for n in nodes:
        nid = n.get("@id")
        if nid:
            id_payloads.setdefault(nid, {})[rel] = json.dumps(n, sort_keys=True, ensure_ascii=False)

    # ---- DIFETTO 5 ----
    # 13. nessun href="#" segnaposto
    dead = len(re.findall(r'href="#"', src))
    if dead:
        fail(rel, f"check 13: {dead} link segnaposto href=\"#\" (i social non hanno un URL vero)")

    # ---- DIFETTO 6 ---- (raccolta)
    for n in nodes:
        t = n.get("@type")
        if (t == "Product") or (isinstance(t, list) and "Product" in t):
            product_shapes.setdefault(tree, set()).add(tuple(sorted(n.keys())))

    # ---- DIFETTO 7 ----
    # 15. nessun salto di livello nei titoli
    prev = 0
    for lvl, txt in c.headings:
        if prev and lvl > prev + 1:
            fail(rel, f"check 15: salto da h{prev} a h{lvl}: {txt[:50]!r}")
        prev = lvl

    # 17. hreflang presente, con x-default, e risolve su disco
    alts = dict(re.findall(r'<link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)"', src))
    if not is404:
        if not alts:
            fail(rel, "check 17: nessun hreflang")
        if "x-default" not in alts:
            fail(rel, "check 17: manca x-default")
        for lang, href in alts.items():
            f = rel_file(href.replace(HOST, ""))
            if not (isinstance(f, Path) and f.exists()):
                fail(rel, f"check 17: hreflang {lang} punta a un file che non esiste: {href}")
        alternates[rel] = alts

    # 18. lang e og:locale coerenti con l'albero
    mlang = re.search(r'<html lang="([a-z-]+)"', src)
    if not mlang:
        fail(rel, "check 18: <html lang> mancante")
    elif mlang.group(1) != tree:
        fail(rel, f"check 18: <html lang=\"{mlang.group(1)}\"> in un albero {tree}")
    mloc = re.search(r'<meta property="og:locale" content="([a-zA-Z_]+)"', src)
    if mloc and not mloc.group(1).lower().startswith(tree):
        fail(rel, f"check 18: og:locale {mloc.group(1)} in un albero {tree}")

    # 20. NAP identica ovunque
    if not is404:
        for needle, label in ((PHONE_E164, "telefono E.164"), (EMAIL, "email")):
            if needle not in src:
                fail(rel, f"check 20: manca {label}")
        for t in set(re.findall(r'href="tel:([^"]+)"', src)):
            if t != PHONE_E164:
                fail(rel, f"check 20: numero tel: diverso dagli altri: {t}")

    # 21. niente em dash o en dash
    for ch, name in (("—", "em dash"), ("–", "en dash")):
        if ch in raw:
            fail(rel, f"check 21: {name} presente ({raw.count(ch)})")

    # 22. struttura di base
    for need in ('<main id="main"', "skip-link", "<header", "<footer", 'name="viewport"'):
        if need not in src:
            fail(rel, f"check 22: manca {need}")

    # 23. niente segnaposto nel testo visibile
    for bad in ("lorem", "TODO", "{{", "XXX", "da definire"):
        if bad in text:
            fail(rel, f"check 23: segnaposto {bad!r} nel testo visibile")


# ---------------------------------------------------------------- fine corsa

# ---- DIFETTO 4 ----
# 12. uno @id, un payload. Se lo stesso @id e' dichiarato in due pagine con
#     contenuti diversi, il grafo si contraddice e vince l'ultima che Google
#     legge. Le traduzioni vanno prese dalla stessa fonte, non riscritte.
for nid, by_page in sorted(id_payloads.items()):
    variants = set(by_page.values())
    if len(variants) > 1:
        where = ", ".join(sorted(by_page))
        fail("JSON-LD", f"check 12: @id {nid} dichiarato con {len(variants)} payload diversi in: {where}")

# ---- DIFETTO 6 ----
# 14. i nodi Product hanno la stessa forma nei due alberi
if len(product_shapes) > 1:
    keys = {t: set().union(*shapes) for t, shapes in product_shapes.items()}
    only_it = keys.get("it", set()) - keys.get("en", set())
    only_en = keys.get("en", set()) - keys.get("it", set())
    if only_it or only_en:
        fail("JSON-LD", f"check 14: i Product divergono fra alberi. solo IT: {sorted(only_it)}; solo EN: {sorted(only_en)}")

# ---- DIFETTO 8 ----
# 16. ogni albero ha la sua 404
for lang, prefix in TREES.items():
    if lang not in seen_trees:
        continue
    p = ROOT / prefix / "404.html" if prefix else ROOT / "404.html"
    if not p.exists():
        fail(p.relative_to(ROOT).as_posix(), f"check 16: l'albero {lang} non ha una 404: chi sbaglia URL vede l'altra lingua")

# 17b. hreflang reciproco
for rel, alts in alternates.items():
    for lang, href in alts.items():
        if lang == "x-default":
            continue
        f = rel_file(href.replace(HOST, ""))
        if not (isinstance(f, Path) and f.exists()):
            continue
        other = f.relative_to(ROOT).as_posix()
        if other == rel:
            continue
        back = alternates.get(other)
        if back is None:
            fail(rel, f"check 17: {href} non dichiara alternate a sua volta")
        elif set(back.items()) != set(alts.items()):
            fail(rel, f"check 17: hreflang non reciproco con {other}")

# 19. sitemap: stesse URL delle pagine, e ogni URL ha un lastmod
sm = ROOT / "sitemap.xml"
if not sm.exists():
    fail("sitemap.xml", "check 19: sitemap.xml mancante")
else:
    smsrc = sm.read_text(encoding="utf-8")
    sitemap_urls = set(re.findall(r"<loc>(.*?)</loc>", smsrc))
    if sitemap_urls != page_urls:
        only_sm = sorted(sitemap_urls - page_urls)
        only_disk = sorted(page_urls - sitemap_urls)
        fail("sitemap.xml", f"check 19: scarto sitemap/pagine. solo in sitemap: {only_sm}; solo su disco: {only_disk}")
    n_url = len(re.findall(r"<url>", smsrc))
    n_mod = len(re.findall(r"<lastmod>", smsrc))
    if n_mod < n_url:
        fail("sitemap.xml", f"check 19: {n_url - n_mod} URL su {n_url} senza <lastmod>")

robots = (ROOT / "robots.txt").read_text(encoding="utf-8") if (ROOT / "robots.txt").exists() else ""
if f"Sitemap: {HOST}/sitemap.xml" not in robots:
    fail("robots.txt", "check 19: robots.txt non nomina la sitemap")

print(f"host {HOST} · {len(pages)} pagine · alberi {sorted(seen_trees)}")
for f in findings:
    print("FAIL ", f)
print("GATE PASS" if not findings else f"GATE FAIL: {len(findings)} problema/i")
sys.exit(1 if findings else 0)
