"""Corregge i difetti che verify-seo.py trova nelle pagine scritte a mano.

    python _tools/fix-seo-defects.py

Tocca SOLO l'albero italiano e la 404. Le otto pagine sotto /en/ le scrive
gen-en.mjs e vanno corrette li': una modifica a mano sotto /en/ sparisce alla
prima rigenerazione. Stessa cosa per catalogo/ e progetti/, che escono dai loro
generatori.

Cosa fa, e perche':

  404: c'erano DUE <meta name="robots"> nella stessa head, cinque righe
  l'uno dall'altro, "noindex" e poi "index,follow". Vince il piu' restrittivo,
  quindi il risultato era giusto per caso. Il secondo e' un residuo del
  template delle pagine normali e se ne va.

  404: mancava lo skip-link che tutte le altre pagine hanno, e il documento
  saltava da h1 a h3 (i titoli delle colonne del footer). Il salto NON si
  corregge promuovendo gli h3 del footer, perche' il footer e' identico su
  tutte le pagine e cambiarlo qui lo farebbe divergere. Si corregge dando alla
  pagina l'h2 che le manca, sopra i pulsanti.

  Link social: 34 ancore href="#" su 17 pagine, due per pagina. Un'icona che
  punta a "#" non porta da nessuna parte: cliccarla riporta in cima. Non ho
  trovato nessun profilo Instagram o Facebook di MBC da mettere al loro posto,
  quindi il blocco esce. Non e' una perdita: era gia' inerte. Quando il
  cliente dara' gli URL veri, il blocco torna e alimenta anche sameAs, che
  oggi manca del tutto.
"""
import io
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# I file sono letti con newline="" per non toccare i fine riga, quindi qui
# dentro arrivano dei \r\n: un lookahead su \n secco non aggancia niente e la
# prima versione di questo script "non trovava" un blocco che era li'.
SOCIALS = re.compile(
    r'\r?\n[ \t]*<div class="socials">.*?</div>(?=[ \t]*\r?\n)', re.S)


def it_pages():
    """Le pagine italiane scritte a mano. catalogo/ e progetti/ sono generate."""
    out = [os.path.join(ROOT, "404.html"), os.path.join(ROOT, "index.html")]
    for d in ("chi-siamo", "soluzioni", "contatti", "privacy", "cookie"):
        out.append(os.path.join(ROOT, d, "index.html"))
    # generate, ma il blocco socials sta nel footer scritto dal generatore:
    # si toglie anche qui perche' il file in git lo porta, e la prossima
    # rigenerazione lo togliera' da sola una volta corretti i generatori.
    for d in ("catalogo", "progetti"):
        out.append(os.path.join(ROOT, d, "index.html"))
    return [p for p in out if os.path.exists(p)]


def main():
    changed, problems = [], []

    for fp in it_pages():
        rel = os.path.relpath(fp, ROOT).replace("\\", "/")
        s = io.open(fp, encoding="utf-8", newline="").read()
        before = s

        n = len(SOCIALS.findall(s))
        if n != 1:
            problems.append("%s: blocco socials trovato %d volte, atteso 1" % (rel, n))
        else:
            s = SOCIALS.sub("", s, count=1)

        if rel == "404.html":
            stray = '  <meta name="robots" content="index,follow">\n'
            if s.count(stray) != 1:
                problems.append("404.html: il secondo meta robots non e' quello atteso")
            else:
                s = s.replace(stray, "")

            skip = '  <a class="skip-link" href="#main">Salta al contenuto</a>\n'
            if "skip-link" in s:
                problems.append("404.html: lo skip-link c'e' gia'")
            else:
                s = s.replace("<body>\n", "<body>\n" + skip, 1)

            old_btn = '        <div class="btn-row mt-3">'
            new_btn = ('        <h2 class="h4">Da dove ripartire</h2>\n'
                       '        <div class="btn-row mt-3">')
            if s.count(old_btn) != 1:
                problems.append("404.html: la btn-row non e' dove me l'aspettavo")
            else:
                s = s.replace(old_btn, new_btn, 1)

        if s != before:
            changed.append((fp, rel, s))

    if problems:
        print("INTERROTTO, niente scritto:")
        for p in problems:
            print("  " + p)
        return 1

    for fp, rel, s in changed:
        io.open(fp, "w", encoding="utf-8", newline="").write(s)
        print("  scritto %s" % rel)
    print("fatto, %d file" % len(changed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
