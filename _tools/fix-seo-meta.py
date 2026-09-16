"""Porta title e description dentro i limiti che Google mostra davvero.

    python _tools/fix-seo-meta.py

Ogni stringa qui e' stata misurata prima di essere scritta: title 20-60,
description 70-155. Sotto quei limiti la SERP taglia, sopra la riga sembra
vuota e non dice niente.

DOVE VIVE OGNI STRINGA. Non tutte stanno nella pagina: /progetti/ e /catalogo/
escono dai loro generatori e tutto /en/ esce da gen-en.mjs, quindi le stringhe
si correggono LI'. Una modifica alla pagina generata sparisce alla prima
rigenerazione, e in questa stessa sessione e' gia' successo: il blocco social
tolto a mano da catalogo/index.html e' tornato appena il generatore e' ripartito.

Le parole non sono scelte a caso: bolle, cupole, glamping, dehors e ristorazione
sono i termini su cui questo sito deve competere, e stavano gia' quasi tutti
nelle stringhe lunghe. Accorciare non vuol dire togliere quelli.
"""
import io
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

EDITS = {
    # --- pagine italiane scritte a mano ---
    "cookie/index.html": [
        ("<title>Cookie Policy | MBC</title>", "<title>Cookie Policy | MBC SRL</title>"),
        ('content="Informativa sull\'uso dei cookie del sito MBC."',
         'content="Informativa sull\'uso dei cookie del sito MBC. Il sito e\' statico e non '
         'installa cookie di profilazione ne\' di terze parti."'),
    ],
    "chi-siamo/index.html": [
        ("MBC: trent&rsquo;anni nel settore del benessere, oggi specializzata in bolle per "
         "glamping e percorsi benessere chiavi in mano. Scopri la nostra storia e le due formule.",
         "MBC: trent&rsquo;anni nel settore del benessere, oggi specializzata in bolle per "
         "glamping e percorsi chiavi in mano. La nostra storia e le due formule."),
    ],
    "contatti/index.html": [
        ("Contatta MBC per bolle da glamping, saune, grotte di sale e vasche idromassaggio. "
         "Richiedi un preventivo per la tua fornitura o il tuo progetto chiavi in mano.",
         "Contatta MBC per bolle da glamping, cupole, saune e grotte di sale. Richiedi un "
         "preventivo per la fornitura o per il progetto chiavi in mano."),
    ],

    # --- generatori: qui stanno le stringhe vere delle pagine generate ---
    "_tools/gen-progetti.mjs": [
        ("Progetti e realizzazioni glamping | Bolle, saune e idromassaggio | MBC",
         "Progetti glamping: bolle, saune e idromassaggio | MBC"),
    ],
    "_tools/gen-catalogo.mjs": [
        ("Il catalogo MBC 2026 in PDF: quattro misure di bolla con diametro, superficie e "
         "capienza, glamping chiavi in mano, wellness e ristorazione. Sfoglialo o scaricalo.",
         "Il catalogo MBC 2026 in PDF: quattro misure di bolla con diametro, superficie e "
         "capienza, glamping chiavi in mano e ristorazione. Sfoglialo o scaricalo."),
    ],
    "_tools/gen-en.mjs": [
        ("Projects &amp; installations | Glamping bubbles, saunas &amp; hot tubs | MBC",
         "Projects: glamping bubbles, saunas, hot tubs | MBC"),
        ("Cookie Policy of the MBC website.",
         "Cookie Policy of the MBC website. The site is static and installs no profiling or "
         "third-party cookies."),
        ("Privacy Policy of the MBC website.",
         "Privacy Policy of the MBC website: what data we handle when you get in touch, why, "
         "and how long we keep it."),
        ("The MBC 2026 catalogue as a PDF: four bubble sizes with diameter, floor area and "
         "capacity, turnkey glamping, wellness and hospitality. Browse it or download it.",
         "The MBC 2026 catalogue as a PDF: four bubble sizes with diameter, floor area and "
         "capacity, turnkey glamping and hospitality. Browse or download it."),
        ("MBC designs and supplies glamping bubbles, outdoor saunas, salt rooms and hot tubs. "
         "From a single dome to a complete turnkey wellness project. 30 years of experience.",
         "MBC designs and supplies glamping bubbles, outdoor saunas, salt rooms and hot tubs. "
         "From a single dome to a turnkey wellness project. 30 years on."),
    ],
}

# Il title inglese dei cookie sta dentro l'helper legal(), che compone
# `${nome} | MBC`: si allunga la stessa cosa dal lato italiano, non a mano.
GEN_EN_TITLE = ('write("en/cookie/index.html", legal("cookie", "Cookie Policy", "/cookie/",',
                'write("en/cookie/index.html", legal("cookie", "Cookie Policy | MBC SRL", "/cookie/",')


def main():
    plan, bad = [], []
    for rel, edits in EDITS.items():
        fp = os.path.join(ROOT, *rel.split("/"))
        s = io.open(fp, encoding="utf-8", newline="").read()
        for old, new in edits:
            n = s.count(old)
            if n != 1:
                bad.append("%s: trovato %d volte invece di 1: %s" % (rel, n, old[:58]))
                continue
            s = s.replace(old, new)
        plan.append((fp, rel, s))

    if bad:
        print("INTERROTTO, niente scritto:")
        for b in bad:
            print("  " + b)
        return 1

    for fp, rel, s in plan:
        io.open(fp, "w", encoding="utf-8", newline="").write(s)
        print("  scritto %s" % rel)
    print("fatto, %d file. Ora rigenerare: gen-catalogo, gen-progetti, gen-en" % len(plan))
    return 0


if __name__ == "__main__":
    sys.exit(main())
