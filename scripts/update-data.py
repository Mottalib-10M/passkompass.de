#!/usr/bin/env python3
"""Relecture des sources officielles de Passkompass (Einbürgerung).

Ce que le script fait, à chaque lancement (workflow hebdomadaire .github/workflows/update-data.yml) :
  1. relit chaque source listée dans src/data/params-2026.json → "sources" (BAMF, gesetze-im-internet.de,
     Deutsche Rentenversicherung) ;
  2. réduit chaque page à son texte utile (paragraphe de loi, liste de la page) et en calcule l'empreinte SHA-256 ;
     pour le Gesamtfragenkatalog (PDF), lit en plus la date « Stand » imprimée sur la première page ;
  3. compare avec src/data/quellen-stand.json (empreintes et date de la dernière relecture) ;
  4. si rien n'a changé : met à jour la date « geprueft_am » et sort avec le code 0 ;
     si une source a changé : écrit la liste des changements (sortie standard et résumé GitHub), ne touche à
     aucun chiffre et sort avec le code 2, pour qu'une personne relise le texte avant toute nouvelle version.

Pourquoi il ne réécrit pas les chiffres lui-même : les solutions des 310 questions et les délais du StAG sont
établis à la main sur la source primaire (voir /de/methode/). Un changement de loi ou de catalogue doit être lu,
pas recopié par une machine. Le script garantit qu'aucun changement ne passe inaperçu.

Usage :
  python3 scripts/update-data.py           relecture et comparaison
  python3 scripts/update-data.py --init    enregistre l'état actuel comme référence (après une relecture humaine)
Sources sans API : pages HTML de gesetze-im-internet.de (format stable, un paragraphe par page) et PDF du BAMF.
Aucune page d'un site concurrent n'est lue.
"""
import hashlib, html, json, os, re, sys, time, urllib.request
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARAMS = os.path.join(ROOT, 'src', 'data', 'params-2026.json')
STAND = os.path.join(ROOT, 'src', 'data', 'quellen-stand.json')
# Agent de navigateur : la page HTML du catalogue BAMF et service.berlin.de coupaient la connexion à l'ancien agent.
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
# Pages de service sans chiffre repris par le site : leurs avis temporaires changent sans cesse (8 échecs sur 8
# jusqu'au 2026-12-07). On vérifie seulement qu'elles répondent.
NUR_ERREICHBAR = {'berlin-lea', 'hamburg-einb'}
# Une source injoignable aussi longtemps ne se contrôle plus : la tâche échoue au lieu de passer en silence.
MAX_TAGE_NICHT_ERREICHBAR = 21


def fetch(url):
    for versuch in range(3):  # 20 s puis deux nouveaux essais (gesetze-im-internet.de expire souvent depuis GitHub)
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'de-DE,de;q=0.9'})
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.read(), r.headers.get('Content-Type', '')
        except Exception:
            if versuch == 2: raise
            time.sleep(5)


def text_of(raw, ctype, url):
    """Texte utile d'une source, sans menus ni horodatage, pour une empreinte stable."""
    if raw[:4] == b'%PDF' or 'pdf' in ctype:
        return pdf_text(raw)
    s = raw.decode('utf-8', 'replace')
    if 'gesetze-im-internet.de' in url:
        # Le texte de la norme est dans les blocs « jnhtml » ; le reste (menus, pied) change sans que la loi change.
        # En-tête de la norme (titre, « weggefallen ») et texte, jusqu'au pied de page.
        i = s.find('class="jnheader"'); j = s.find('class="footerul"')
        s = s[i if i >= 0 else 0: j if j > i else len(s)]
    else:
        m = re.search(r'<main\b.*?</main>', s, re.S | re.I)
        s = m.group(0) if m else s
        s = re.sub(r'<(script|style|nav|header|footer)\b.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = re.sub(r'\s+', ' ', html.unescape(s)).strip()
    if 'bamf.de' in url:
        # Date de la page et « Aktuell wertet das Bundesamt Tests bis Prüfungsdatum … aus » changent chaque semaine sans que rien de repris par le site ne change.
        s = re.sub(r'(Datum:|Prüfungsdatum)\s*\d{1,2}\.\d{1,2}\.\d{4}', r'\1', s)
    return s


def pdf_text(raw):
    """Texte du PDF par pypdf (pip install pypdf), le même en local et dans le workflow."""
    import io
    from pypdf import PdfReader
    return '\n'.join((pg.extract_text() or '') for pg in PdfReader(io.BytesIO(raw)).pages)


def katalog_stand(txt):
    m = re.search(r'Stand[:\s]+(\d{1,2})\.(\d{1,2})\.(\d{4})', txt)
    return f'{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}' if m else None


def main():
    init = '--init' in sys.argv
    params = json.load(open(PARAMS, encoding='utf-8'))
    old = json.load(open(STAND, encoding='utf-8')) if os.path.exists(STAND) else {'quellen': {}}
    new, changes, errors = {}, [], []
    for key, src in params['sources'].items():
        url = src['url']
        try:
            raw, ctype = fetch(url)
            # Page de maintenance servie en 200 (DRV, fêtes de fin d'année) : source non lue, pas « texte changé ».
            if 'Internetseiten sind vorübergehend nicht erreichbar'.encode() in raw: raise RuntimeError('Wartungsseite')
        except Exception as e:  # une source injoignable ne bloque pas les autres
            if key in NUR_ERREICHBAR and getattr(e, 'code', None) in (401, 403, 429):
                # Le serveur répond mais refuse les robots (service.berlin.de, page lue au navigateur le 2026-12-24) :
                # la page existe, et le site n'en reprend aucun chiffre.
                new[key] = {'url': url, 'nur_erreichbarkeit': True}
                continue
            errors.append(f'{key}: {url} nicht erreichbar ({e})')
            prev = old['quellen'].get(key)
            if prev:
                seit = prev.get('nicht_erreichbar_seit', date.today().isoformat())
                new[key] = {**prev, 'nicht_erreichbar_seit': seit}
                if (date.today() - date.fromisoformat(seit)).days >= MAX_TAGE_NICHT_ERREICHBAR:
                    changes.append(f'{key}: seit {seit} nicht erreichbar, also nicht geprüft – {url}')
            continue
        if key in NUR_ERREICHBAR:
            new[key] = {'url': url, 'nur_erreichbarkeit': True}
            continue
        if key == 'bamf-katalog' and raw[:4] != b'%PDF':
            # La page du BAMF renvoie au PDF (…pdf?__blob=publicationFile&v=N) : c'est lui qu'on relit.
            m = re.search(r'href="([^"]+\.pdf\?__blob=publicationFile[^"]*)"', raw.decode('utf-8', 'replace'))
            if m:
                pdf_url = html.unescape(m.group(1))
                raw, ctype = fetch(pdf_url)
        txt = text_of(raw, ctype, url)
        if key == 'bamf-katalog':
            # Le texte extrait du PDF varie avec la version de pypdf (faux changements en CI) : l'empreinte ne porte
            # que sur la date « Stand » et le numéro de version du PDF publié par le BAMF.
            v = re.search(r'[?&]v=(\d+)', pdf_url) if 'pdf_url' in locals() else None
            stand = katalog_stand(txt)
            txt = f"Stand {stand}; v={v.group(1) if v else '?'}"
        entry = {'url': url, 'sha256': hashlib.sha256(txt.encode('utf-8')).hexdigest(), 'zeichen': len(txt)}
        if key == 'bamf-katalog':
            entry['pdf'] = pdf_url if 'pdf_url' in locals() else None
            entry['stand'] = stand
            if entry['stand'] and entry['stand'] != params['katalog']['stand']:
                changes.append(f"{key}: neuer Katalogstand {entry['stand']} (Seite: {params['katalog']['stand']})")
        prev = old['quellen'].get(key)
        if prev and prev['sha256'] != entry['sha256']:
            changes.append(f'{key}: Text geändert ({prev["zeichen"]} → {entry["zeichen"]} Zeichen) – {url}')
        elif not prev and not init:
            changes.append(f'{key}: neue Quelle ohne Referenz – mit --init nach Prüfung aufnehmen')
        new[key] = entry

    report = []
    if errors: report += ['Nicht erreichbar:'] + [f'- {e}' for e in errors]
    if changes and not init: report += ['Geänderte Quellen (bitte lesen, Zahlen und Lösungen von Hand anpassen, dann --init):'] + [f'- {c}' for c in changes]
    if not report: report = [f'{len(new)} Quellen geprüft, keine Änderung.']
    print('\n'.join(report))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write('\n'.join(report) + '\n')

    if changes and not init:
        sys.exit(2)
    out = {'_lisezmoi': 'Empreintes des sources officielles, écrites par scripts/update-data.py. Ne pas éditer à la main.',
           # Date « Gesetze geprüft am » du site : avancée seulement si toutes les sources ont été lues.
           'geprueft_am': old.get('geprueft_am') if errors and not init else date.today().isoformat(), 'quellen': new}
    json.dump(out, open(STAND, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(STAND, 'a').write('\n')


if __name__ == '__main__':
    main()
