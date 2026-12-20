/**
 * Entraîneur du test « Leben in Deutschland » / Einbürgerungstest.
 *   mode « probe »   : une Probeprüfung comme l'examen (30 questions générales + 3 du Land, 17 bonnes pour réussir).
 *   mode « katalog » : tout le catalogue ou un thème ou un Land, question par question, avec la solution.
 * Le premier rendu est celui du build (graine fixe) ; un nouveau tirage ne se fait qu'au clic (RECETTE §17.5).
 * Les questions restent en allemand, comme à l'examen ; la page anglaise ajoute la traduction.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import SelectField from '../ui/SelectField';
import { FRAGEN, ALLGEMEIN, LAENDER, THEMEN, STAND, landFragen, probetest, type Frage } from '../../lib/fragen';
import P from '../../data/params-2026.json';
import type { Lang } from '../../lib/format';

const L = {
  de: { land: 'Bundesland', neu: 'Neue Probeprüfung', frage: 'Frage', von: 'von', weiter: 'Nächste Frage', zurueck: 'Zurück', richtig: 'Richtig', falsch: 'Falsch, richtig ist', ergebnis: 'Ihr Ergebnis', beantwortet: 'beantwortet', bestanden: 'Bestanden', nicht: 'Noch nicht bestanden', grenze: `Bestanden ab ${P.test.bestehen} von ${P.test.fragen} richtigen Antworten, ${P.test.minuten} Minuten Zeit.`, auswahl: 'Fragen', alle: `Alle ${P.katalog.allgemein} allgemeinen Fragen`, fehler: 'Ihre Fehler', bild: 'Im Test als Bild; hier in Worten beschrieben.', zufall: 'Zufällige Frage', landQ: 'Landesfrage', lidGrenze: `Test „Leben in Deutschland“: ab ${P.test.lidBestehen} richtigen Antworten bestanden, ab ${P.test.bestehen} gilt er auch für die Einbürgerung.`, lidVoll: 'Bestanden, zählt auch für die Einbürgerung', lidKurs: 'Orientierungskurs bestanden, für die Einbürgerung fehlen', gemerkt: (l: string, n: number, m: number) => `${l}: ${n} von ${m} beantwortet. Dieser Stand bleibt 7 Tage auf diesem Gerät gespeichert.`, weiterMit: (l: string) => `Weiter mit ${l}`, verwerfen: (n: number) => `Neue Prüfung starten? ${n === 1 ? 'Ihre Antwort wird' : `Ihre ${n} Antworten werden`} dann gelöscht.`, ja: 'Neu starten', nein: 'Weitermachen', erhalten: (l: string, n: number) => `Bei einem Wechsel des Bundeslandes bleiben Ihre ${n} Antworten für ${l} erhalten; jedes Land hat eine eigene Prüfung.`, laeuft: (l: string, n: number, m: number, i: number) => `Ihre Probeprüfung läuft noch: ${l}, ${n} von ${m} beantwortet.`, weiterBei: (i: number) => `Weiter bei Frage ${i}`, probeLaeuft: (l: string, n: number, m: number) => `Laufende Probeprüfung fortsetzen (${l}, ${n} von ${m} beantwortet)` },
  en: { land: 'Federal state', neu: 'New mock test', frage: 'Question', von: 'of', weiter: 'Next question', zurueck: 'Back', richtig: 'Correct', falsch: 'Wrong, the answer is', ergebnis: 'Your score', beantwortet: 'answered', bestanden: 'Passed', nicht: 'Not passed yet', grenze: `Pass mark: ${P.test.bestehen} of ${P.test.fragen} correct, ${P.test.minuten} minutes.`, auswahl: 'Questions', alle: `All ${P.katalog.allgemein} general questions`, fehler: 'Your mistakes', bild: 'Shown as a picture in the test; described in words here.', zufall: 'Random question', landQ: 'State question', lidGrenze: `“Leben in Deutschland” test: passed from ${P.test.lidBestehen} correct answers; from ${P.test.bestehen} it also counts for citizenship.`, lidVoll: 'Passed, also counts for citizenship', lidKurs: 'Orientation course passed; for citizenship you still need', gemerkt: (l: string, n: number, m: number) => `${l}: ${n} of ${m} answered. This progress is kept on this device for 7 days.`, weiterMit: (l: string) => `Continue with ${l}`, verwerfen: (n: number) => `Start a new test? Your ${n === 1 ? 'answer' : `${n} answers`} will be deleted.`, ja: 'Start again', nein: 'Keep going', erhalten: (l: string, n: number) => `If you switch state, your ${n} answers for ${l} are kept; each state has its own test.`, laeuft: (l: string, n: number, m: number, i: number) => `Your mock test is still in progress: ${l}, ${n} of ${m} answered.`, weiterBei: (i: number) => `Continue at question ${i}`, probeLaeuft: (l: string, n: number, m: number) => `Resume your mock test (${l}, ${n} of ${m} answered)` },
  tr: { land: 'Eyalet', neu: 'Yeni deneme sınavı', frage: 'Soru', von: '/', weiter: 'Sonraki soru', zurueck: 'Geri', richtig: 'Doğru', falsch: 'Yanlış, doğru cevap', ergebnis: 'Sonucunuz', beantwortet: 'cevaplandı', bestanden: 'Geçtiniz', nicht: 'Henüz geçmediniz', grenze: `${P.test.fragen} sorudan en az ${P.test.bestehen} doğru gerekir, süre ${P.test.minuten} dakika. Sorular sınavdaki gibi Almanca.`, auswahl: 'Sorular', alle: `${P.katalog.allgemein} genel sorunun tümü`, fehler: 'Hatalarınız', bild: 'Sınavda resim olarak; burada sözle anlatılıyor.', zufall: 'Rastgele soru', landQ: 'Eyalet sorusu', lidGrenze: `„Leben in Deutschland“ testi: ${P.test.lidBestehen} doğru cevapla geçilir, ${P.test.bestehen} doğru cevap vatandaşlık için de geçerlidir.`, lidVoll: 'Geçtiniz, vatandaşlık için de geçerli', lidKurs: 'Oryantasyon kursunu geçtiniz; vatandaşlık için eksik doğru sayısı', gemerkt: (l: string, n: number, m: number) => `${l}: ${m} sorudan ${n} tanesi cevaplandı. Bu durum 7 gün boyunca bu cihazda saklanır.`, weiterMit: (l: string) => `${l} ile devam et`, verwerfen: (n: number) => `Yeni sınav başlatılsın mı? ${n} cevabınız silinir.`, ja: 'Yeniden başlat', nein: 'Devam et', erhalten: (l: string, n: number) => `Eyalet değiştirirseniz ${l} için verdiğiniz ${n} cevap saklanır; her eyaletin kendi sınavı vardır.`, laeuft: (l: string, n: number, m: number, i: number) => `Deneme sınavınız sürüyor: ${l}, ${m} sorudan ${n} tanesi cevaplandı.`, weiterBei: (i: number) => `${i}. sorudan devam et`, probeLaeuft: (l: string, n: number, m: number) => `Deneme sınavına devam et (${l}, ${m} sorudan ${n} cevaplandı)` },
  ar: { land: 'الولاية', neu: 'اختبار تجريبي جديد', frage: 'السؤال', von: 'من', weiter: 'السؤال التالي', zurueck: 'رجوع', richtig: 'صحيح', falsch: 'خطأ، الإجابة الصحيحة', ergebnis: 'نتيجتك', beantwortet: 'تمت الإجابة', bestanden: 'ناجح', nicht: 'لم تنجح بعد', grenze: `النجاح بـ ${P.test.bestehen} إجابة صحيحة من ${P.test.fragen} خلال ${P.test.minuten} دقيقة. الأسئلة بالألمانية كما في الامتحان.`, auswahl: 'الأسئلة', alle: `جميع الأسئلة العامة (${P.katalog.allgemein})`, fehler: 'أخطاؤك', bild: 'تظهر صورةً في الامتحان؛ وهنا موصوفة بالكلمات.', zufall: 'سؤال عشوائي', landQ: 'سؤال الولاية', lidGrenze: `اختبار „Leben in Deutschland“: النجاح بـ ${P.test.lidBestehen} إجابة صحيحة، ومن ${P.test.bestehen} يُحتسب أيضًا للتجنس.`, lidVoll: 'ناجح، ويُحتسب أيضًا للتجنس', lidKurs: 'نجحت في دورة التوجيه؛ ينقصك للتجنس', gemerkt: (l: string, n: number, m: number) => `${l}: تمت الإجابة عن ${n} من ${m}. يبقى هذا التقدم محفوظًا على هذا الجهاز لمدة 7 أيام.`, weiterMit: (l: string) => `المتابعة مع ${l}`, verwerfen: (n: number) => `بدء اختبار جديد؟ ستُحذف إجاباتك (${n}).`, ja: 'ابدأ من جديد', nein: 'متابعة', erhalten: (l: string, n: number) => `عند تغيير الولاية تبقى إجاباتك (${n}) الخاصة بـ ${l} محفوظة؛ لكل ولاية اختبارها الخاص.`, laeuft: (l: string, n: number, m: number, i: number) => `اختبارك التجريبي ما زال جاريًا: ${l}، تمت الإجابة عن ${n} من ${m}.`, weiterBei: (i: number) => `المتابعة من السؤال ${i}`, probeLaeuft: (l: string, n: number, m: number) => `متابعة الاختبار التجريبي (${l}، ${n} من ${m})` },
};

type Sitz = { seed: number; idx: number; antw: Record<string, number> };
/** Épreuve gardée 7 jours sur l'appareil (localStorage, décision du 2026-12-21) ; un état d'onglet d'avant reste lu une fois. */
const TAGE7 = 7 * 864e5;
function lesen(k: string) {
  const v = JSON.parse(localStorage.getItem(k) ?? sessionStorage.getItem(k) ?? 'null');
  if (v && typeof v.ts === 'number' && Date.now() - v.ts > TAGE7) { localStorage.removeItem(k); return null; }
  return v;
}
const LEER: Sitz = { seed: 1, idx: 0, antw: {} };

interface Props { lang: Lang; mode: 'probe' | 'katalog'; land?: string; auswahl?: string; idPrefix?: string; /** Test « Leben in Deutschland » : deux seuils (15 pour le cours, 17 pour la naturalisation). */ lid?: boolean }

export default function Trainer({ lang, mode, land: land0, auswahl: aus0, idPrefix = 'q', lid = false }: Props) {
  const t = L[lang];
  const [land, setLand] = useState(land0 ?? 'BE');
  const [aus, setAus] = useState(aus0 ?? 'alle');
  // Un état par Land (tirage, question, réponses) : changer de Land n'efface plus rien, revenir le retrouve tel quel.
  // Gardé 7 jours sur l'appareil (localStorage) par version du catalogue : survit à la fermeture de l'onglet et au passage DE/EN, ne quitte pas l'appareil.
  const [alle, setAlle] = useState<Record<string, Sitz>>({});
  const key = mode === 'probe' ? land : 'katalog';
  const { seed, idx, antw } = alle[key] ?? LEER;
  const upd = (p: Partial<Sitz>) => { setWieder(false); setAlle((o) => ({ ...o, [key]: { ...(o[key] ?? LEER), ...p } })); };
  const setIdx = (i: number) => { fokus.current = true; upd({ idx: i }); };
  const [vorher, setVorher] = useState<string | null>(null);
  const [frag, setFrag] = useState(false);
  const [da, setDa] = useState(false);
  const [wieder, setWieder] = useState(false);
  const [probe, setProbe] = useState<{ land: string; n: number } | null>(null);
  const SK = `pk-sitz:${STAND}:${mode}${lid ? ':lid' : ''}`;
  useEffect(() => {
    try {
      // Accueil : le Land choisi suit le visiteur (DE ↔ EN) ; une page de Land garde le sien.
      const v = lesen(SK);
      if (v && typeof v.alle === 'object') {
        setAlle(v.alle);
        const l = (!land0 || idPrefix === 'home') && LAENDER.some((x) => x.code === v.land) ? v.land : land;
        if (l !== land) setLand(l);
        if (!aus0 && typeof v.aus === 'string') setAus(v.aus);
        // Série en cours retrouvée à l'arrivée : on le dit, avec un bouton de reprise.
        const s = v.alle[mode === 'probe' ? l : 'katalog'];
        if (mode === 'probe' && s) { const n = probetest(l, s.seed).filter((x) => s.antw[x.id] !== undefined).length; if (n > 0 && n < P.test.fragen) setWieder(true); }
      }
      // Page du catalogue : rappel d'une Probeprüfung commencée (gardée 7 jours), avec lien vers l'accueil où elle reprend.
      if (mode === 'katalog') {
        const pv = lesen(`pk-sitz:${STAND}:probe`);
        const ps = pv?.alle?.[pv.land];
        if (ps && LAENDER.some((x) => x.code === pv.land)) { const n = probetest(pv.land, ps.seed).filter((x) => ps.antw[x.id] !== undefined).length; if (n > 0 && n < P.test.fragen) setProbe({ land: pv.land, n }); }
      }
    } catch { /* mode privé ou donnée illisible : on repart de la page */ }
    setDa(true);
  }, []);
  useEffect(() => { if (da) { try { localStorage.setItem(SK, JSON.stringify({ land, aus, alle, ts: Date.now() })); } catch { /* mode privé */ } } }, [da, land, aus, alle]);
  // Après « question suivante » (pas au chargement) : le focus va sur la nouvelle question, lue une fois par le lecteur d'écran.
  const fokus = useRef(false); const frageRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (fokus.current) { fokus.current = false; frageRef.current?.focus(); } }, [idx, key]);
  const liste: Frage[] = useMemo(() => {
    if (mode === 'probe') return probetest(land, seed);
    if (aus === 'alle') return ALLGEMEIN;
    if (aus.startsWith('land-')) return landFragen(aus.slice(5));
    const th = THEMEN.find((x) => x.id === aus);
    return th ? ALLGEMEIN.filter((f) => Number(f.id) >= th.von && Number(f.id) <= th.bis) : ALLGEMEIN;
  }, [mode, land, seed, aus]);
  const f = liste[Math.min(idx, liste.length - 1)];
  const gewaehlt = antw[f.id];
  const beantwortet = liste.filter((x) => antw[x.id] !== undefined);
  const richtig = beantwortet.filter((x) => antw[x.id] === x.a).length;
  const fertig = mode === 'probe' && beantwortet.length === liste.length;
  const neu = () => { setFrag(false); upd({ seed: seed + 1 + Math.floor(Math.random() * 1e6), idx: 0, antw: {} }); };
  const zahl = (l: string) => { const a = alle[l]; return a ? probetest(l, a.seed).filter((x) => a.antw[x.id] !== undefined).length : 0; };
  const auswahlOpts = [{ value: 'alle', label: t.alle }, ...THEMEN.map((x) => ({ value: x.id, label: `${x.von}–${x.bis}: ${lang === 'de' ? x.de : x.en}` })), ...LAENDER.map((x) => ({ value: `land-${x.code}`, label: `${t.landQ}: ${lang === 'de' ? x.de : x.en}` }))];
  const landOpts = LAENDER.map((x) => ({ value: x.code, label: lang === 'de' ? x.de : x.en }));
  const nr = f.l ? `${f.l} ${f.id.split('-')[1]}` : `Nr. ${f.id}`;
  const btn = (i: number) => {
    const done = gewaehlt !== undefined;
    const cls = !done ? 'border-navy-300 bg-white hover:border-accent-500 hover:bg-accent-50' : i === f.a ? 'border-green-700 bg-green-50' : i === gewaehlt ? 'border-red-700 bg-red-50' : 'border-navy-200 bg-white opacity-70';
    return (
      <button key={i} type="button" aria-pressed={gewaehlt === i}
        onClick={() => { if (!done) upd({ antw: { ...antw, [f.id]: i } }); }}
        className={`flex min-h-11 w-full items-start gap-3 rounded-lg border-2 px-3 py-2.5 text-left text-[0.95rem] text-navy-900 ${cls}`}>
        <span aria-hidden="true" className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-navy-300 text-xs font-semibold">{'abcd'[i]}</span>
        <span><span lang="de" dir="ltr">{f.o[i]}</span>{lang === 'en' && <span className="block text-sm text-navy-600">{f.e[i + 1]}</span>}</span>
      </button>
    );
  };
  const urteil = lid ? (richtig >= P.test.bestehen ? t.lidVoll : richtig >= P.test.lidBestehen ? `${t.lidKurs} ${P.test.bestehen - richtig}` : t.nicht) : richtig >= P.test.bestehen ? t.bestanden : t.nicht;
  const fehler = liste.filter((x) => antw[x.id] !== undefined && antw[x.id] !== x.a);
  return (
    <div data-trainer className="rounded-xl border border-navy-200 bg-white p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div>
          <div className="mb-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            {mode === 'probe'
              ? <SelectField id={`${idPrefix}-land`} label={t.land} value={land} onChange={(x) => { setFrag(false); setWieder(false); setVorher(beantwortet.length ? land : null); setLand(String(x)); }} options={landOpts} />
              : <SelectField id={`${idPrefix}-aus`} label={t.auswahl} value={aus} onChange={(x) => { setAus(String(x)); upd({ idx: 0 }); }} options={auswahlOpts} />}
            <button type="button" onClick={() => (mode === 'probe' ? (beantwortet.length && !fertig ? setFrag(true) : neu()) : setIdx(Math.floor(Math.random() * liste.length)))} className="h-12 rounded-lg border border-accent-700 px-4 text-sm font-semibold text-accent-700 hover:bg-accent-50">{mode === 'probe' ? t.neu : t.zufall}</button>
          </div>
          {mode === 'probe' && beantwortet.length > 0 && !fertig && !wieder && <p data-erhalten className="mb-3 text-xs text-navy-600">{t.erhalten(landOpts.find((x) => x.value === land)!.label, beantwortet.length)}</p>}
          {wieder && beantwortet.length > 0 && !fertig && (
            <p role="status" data-wieder className="mb-3 rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm text-navy-900">
              {t.laeuft(landOpts.find((x) => x.value === land)!.label, beantwortet.length, liste.length, idx + 1)}{' '}
              <button type="button" onClick={() => { setWieder(false); frageRef.current?.focus(); frageRef.current?.scrollIntoView({ block: 'center' }); }} className="inline-flex min-h-11 items-center font-semibold text-accent-700 underline">{t.weiterBei(idx + 1)}</button>
            </p>
          )}
          {probe && <p data-probe-laeuft className="mb-3 rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm"><a href={`/${lang}/`} className="inline-flex min-h-11 items-center font-semibold text-accent-700 underline">{t.probeLaeuft(LAENDER.find((x) => x.code === probe.land)![lang === 'de' ? 'de' : 'en'], probe.n, P.test.fragen)}</a></p>}
          {frag && (
            <div role="alert" data-neu-fragen className="mb-3 rounded-lg border border-navy-300 bg-navy-50 p-3 text-sm text-navy-900">
              <p className="font-medium">{t.verwerfen(beantwortet.length)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => setFrag(false)} className="h-11 rounded-lg bg-accent-700 px-4 text-sm font-semibold text-white">{t.nein}</button>
                <button type="button" onClick={neu} className="h-11 rounded-lg border border-navy-400 bg-white px-4 text-sm font-medium text-navy-800">{t.ja}</button>
              </div>
            </div>
          )}
          {mode === 'probe' && vorher && vorher !== land && zahl(vorher) > 0 && (
            <p role="status" data-gemerkt className="mb-3 rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm text-navy-900">
              {t.gemerkt(landOpts.find((x) => x.value === vorher)!.label, zahl(vorher), P.test.fragen)}{' '}
              <button type="button" onClick={() => { setLand(vorher); setVorher(null); }} className="inline-flex min-h-11 items-center font-semibold text-accent-700 underline">{t.weiterMit(landOpts.find((x) => x.value === vorher)!.label)}</button>
            </p>
          )}
          <p data-fortschritt className="text-sm font-medium text-navy-600">{t.frage} {idx + 1} {t.von} {liste.length} · {nr} · {beantwortet.length} {t.beantwortet}</p>
          <p ref={frageRef} tabIndex={-1} className="mt-1 text-lg font-semibold leading-snug text-navy-900 focus:outline-none" lang="de" dir="ltr">{f.q}</p>
          {lang === 'en' && <p className="mt-1 text-navy-700">{f.e[0]}</p>}
          {(f.n || f.b) && <p className="mt-1 text-sm italic text-navy-600">{f.n ? (lang === 'de' ? f.n[0] : f.n[1]) : t.bild}</p>}
          <div className="mt-3 grid gap-2">{[0, 1, 2, 3].map(btn)}</div>
          {/* Seule zone annoncée : la correction, une fois, avec le texte de la bonne réponse ; à la dernière réponse, le résultat. */}
          <p role="status" data-korrektur className={`mt-2 text-sm font-semibold empty:hidden ${gewaehlt === f.a ? 'text-green-800' : 'text-red-800'}`}>{gewaehlt !== undefined && <>{gewaehlt === f.a ? t.richtig : <>{t.falsch}: {'abcd'[f.a]}) <span lang="de" dir="ltr">{f.o[f.a]}</span></>}{fertig && ` · ${t.ergebnis}: ${richtig} / ${liste.length} · ${urteil}`}</>}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={idx === 0} onClick={() => setIdx(Math.max(0, idx - 1))} className="h-11 rounded-lg border border-navy-300 px-4 text-sm font-medium text-navy-700 disabled:opacity-40">{t.zurueck}</button>
            <button type="button" disabled={idx >= liste.length - 1} onClick={() => setIdx(Math.min(liste.length - 1, idx + 1))} className="h-11 flex-1 rounded-lg bg-accent-700 px-4 text-sm font-semibold text-white disabled:opacity-40">{t.weiter}</button>
          </div>
        </div>
        <div data-resultat className="h-fit lg:sticky lg:top-20 rounded-lg border-t-4 border-accent-500 bg-navy-50 p-4 sm:p-5">
          <p className="text-sm font-medium text-navy-700">{t.ergebnis}</p>
          <p className="tabular-nums mt-1 text-[2.3rem] font-bold leading-tight text-navy-900">{richtig} / {mode === 'probe' ? liste.length : beantwortet.length}</p>
          <p className="mt-1 text-sm text-navy-700">{beantwortet.length} {t.beantwortet}{fertig ? ` · ${urteil}` : ''}</p>
          <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded bg-navy-200"><div className="h-full bg-accent-500" style={{ width: `${(beantwortet.length / liste.length) * 100}%` }} /></div>
          <p className="mt-3 text-xs text-navy-600">{lid ? t.lidGrenze : t.grenze}</p>
          {fehler.length > 0 && (
            <details className="mt-3 text-sm"><summary className="cursor-pointer font-medium text-navy-800">{t.fehler} ({fehler.length})</summary>
              <ul className="mt-2 space-y-1">{fehler.map((x) => <li key={x.id}><button type="button" className="min-h-11 text-left underline" onClick={() => setIdx(liste.indexOf(x))}>{x.l ? `${x.l} ${x.id.split('-')[1]}` : x.id}: <span lang="de" dir="ltr">{x.o[x.a]}</span></button></li>)}</ul>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
export const FRAGEN_ANZAHL = FRAGEN.length;
