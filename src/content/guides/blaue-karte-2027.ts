import { defineGuide } from '../../lib/page-types';
import { KIT as K } from '../../lib/kit';
import P27 from '../../data/params-2027.json';

/* Blaue Karte 2027 : mêmes pourcentages du § 18g AufenthG, appliqués à la Beitragsbemessungsgrenze RV 2027
   (106 200 €, Bundesrat du 20/11/2026, communiqué DRV). Verordnung publiée : BGBl. 2026 I Nr. 387 du 18/12/2026, § 5, lue le 2026-12-24. Bekanntmachung du BMI pour 2027 : pas trouvée au 2026-12-24. */
const S = K.blauSchwellen(), S27 = K.blauSchwellen({ ...K.P.blau, ...P27.blau }), B = K.P.blau;
const de = (x: number, d = 0) => x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const en = (x: number, d = 0) => x.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const ROWS = (h: { eur: (x: number, d?: number) => string }, l: 'de' | 'en') => [
  [l === 'de' ? 'Regelfall (50 %)' : 'Standard (50%)', h.eur(S.regel), h.eur(S27.regel), h.eur(S27.regel - S.regel)],
  [l === 'de' ? 'Engpassberuf oder Berufseinsteiger (45,3 %)' : 'Shortage occupation or recent graduate (45.3%)', h.eur(S.engpass, 2), h.eur(S27.engpass, 2), h.eur(S27.engpass - S.engpass, 2)],
  [l === 'de' ? 'Regelfall pro Monat (12 Gehälter)' : 'Standard per month (12 salaries)', h.eur(S.regel / 12), h.eur(S27.regel / 12), h.eur((S27.regel - S.regel) / 12)],
  [l === 'de' ? 'Beitragsbemessungsgrenze Rentenversicherung' : 'Pension contribution ceiling', h.eur(S.bbg), h.eur(S27.bbg), h.eur(S27.bbg - S.bbg)],
];

export default defineGuide({
  id: 'blaue-karte-2027', group: 'aufenthalt', order: 121,
  tool: 'blau', toolArg: { jahr: String(S27.jahr) },
  related: ['blaue-karte', 'niederlassungserlaubnis', 'voraussetzungen', 'kosten'],
  sources: ['aufenthg18g', 'drv-bbg-2027', 'drv-bbg', 'bmi-blau-2026'],
  de: {
    slug: 'blaue-karte-gehalt-2027',
    nav: 'Blaue Karte Gehalt 2027', card: `Ab Januar 2027: ${de(S27.regel)} € oder ${de(S27.engpass, 2)} €`,
    title: `Blaue Karte Gehalt 2027: Mindestgehalt ${de(S27.regel)} € im Check`,
    description: `Blaue Karte Gehalt 2027: ab 1. Januar ${de(S27.regel)} € brutto im Jahr, ${de(S27.engpass, 2)} € in Engpassberufen. Vergleich mit 2026, Quelle und ein Rechner für Ihr eigenes Gehalt.`,
    h1: 'Blaue Karte Gehalt 2027: die neuen Mindestgehälter',
    intro: 'Bruttojahresgehalt eingeben: Der Rechner prüft es gegen die Grenzen der Blauen Karte für 2027. Das Jahr 2026 bleibt im Rechner wählbar.',
    resume: `Das Mindestgehalt für die Blaue Karte EU steigt am 1. Januar 2027 auf ${de(S27.regel)} € brutto im Jahr. In Engpassberufen wie Medizin, Ingenieurwesen und Informatik sowie für Berufseinsteiger, deren Hochschulabschluss höchstens drei Jahre zurückliegt, gilt die niedrigere Grenze von ${de(S27.engpass, 2)} €. Beide Beträge folgen aus § 18g AufenthG: Er verlangt 50 Prozent beziehungsweise 45,3 Prozent der Beitragsbemessungsgrenze der allgemeinen Rentenversicherung. Diese Grenze beträgt 2027 ${de(S27.bbg)} € im Jahr, also ${de(S27.bbg / 12)} € im Monat; der Bundesrat hat der Verordnung über die Rechengrößen 2027 am 20. November 2026 zugestimmt, und sie ist am 18. Dezember 2026 im Bundesgesetzblatt verkündet worden (BGBl. 2026 I Nr. 387). Gegenüber 2026 steigt die Regelgrenze damit um ${de(S27.regel - S.regel)} € und die niedrigere Grenze um ${de(S27.engpass - S.engpass, 2)} €. Das Bundesministerium des Innern gibt die Beträge zusätzlich im Bundesanzeiger bekannt; für 2026 geschah das am 2. Dezember 2025, für 2027 haben wir die Bekanntmachung bis zum 24. Dezember 2026 im Bundesanzeiger nicht gefunden. Am Rechenweg ändert sie nichts.`,
    faqs: [
      { q: 'Wie hoch ist das Mindestgehalt der Blauen Karte 2027?', a: `Ab 1. Januar 2027 ${de(S27.regel)} € brutto im Jahr im Regelfall und ${de(S27.engpass, 2)} € in Engpassberufen und für Berufseinsteiger. Das sind 50 und 45,3 Prozent der Beitragsbemessungsgrenze der Rentenversicherung von ${de(S27.bbg)} €, wie es § 18g AufenthG vorschreibt. Monatlich entspricht die Regelgrenze bei zwölf Gehältern ${de(S27.regel / 12)} €.` },
      { q: 'Reicht ein Vertrag mit dem Gehalt von 2026 noch im Jahr 2027?', a: `Nicht unbedingt. Ein Vertrag über ${de(S.regel)} € erfüllte 2026 die Regelgrenze, liegt 2027 aber ${de(S27.regel - S.regel)} € darunter. Wer den Antrag Ende 2026 stellt, sollte bei der Ausländerbehörde nachfragen, welche Grenze bei der Entscheidung angewendet wird, und das Gehalt im Vertrag notfalls anheben lassen. Bei einer Verlängerung zählt in der Regel die dann geltende Grenze.` },
      { q: 'Wann veröffentlicht das Innenministerium die Werte für 2027?', a: 'Das Bundesministerium des Innern gibt die Mindestgehälter nach § 18g Abs. 7 AufenthG jedes Jahr im Bundesanzeiger bekannt, für 2026 mit der Bekanntmachung vom 2. Dezember 2025. Die Bekanntmachung für 2027 haben wir bis zum 24. Dezember 2026 im Bundesanzeiger nicht gefunden; das Gesetz verlangt sie bis zum 31. Dezember. Die Beträge ergeben sich aber schon jetzt aus dem Gesetz und der beschlossenen Beitragsbemessungsgrenze.' },
    ],
    body: (h) => `
<h2>Blaue Karte Gehalt: 2026 und 2027 im Vergleich</h2>
${h.table(['Grenze', String(B.jahr), String(S27.jahr), 'Anstieg'], ROWS(h, 'de'), 'Mindestgehälter der Blauen Karte EU nach § 18g AufenthG, brutto im Jahr.', ['l', 'r', 'r', 'r'])}
<p>Rechenweg: ${h.src('aufenthg18g', '§ 18g AufenthG')} nennt Anteile der Beitragsbemessungsgrenze, keine festen Beträge. Die Grenze für 2027 steht in den ${h.src('drv-bbg-2027', 'Rechengrößen der Sozialversicherung 2027')}, die für 2026 in den ${h.src('drv-bbg', 'Rechengrößen 2026')}. Die Werte für 2026 hat das Innenministerium in seiner ${h.src('bmi-blau-2026', 'Bekanntmachung vom 2. Dezember 2025')} bestätigt; die Bekanntmachung für 2027 folgt, und wir prüfen sie, sobald sie erscheint.</p>
${h.mini('blau', { p: ['g', 'eng'], d: { g: 52000, jahr: String(S27.jahr) }, t: 'Reicht Ihr Gehalt 2027?' })}
<h2>Wen die neue Grenze betrifft</h2>
<p>Wer mit einem Gehalt knapp über der Grenze von 2026 plant, fällt 2027 leicht darunter. Ein Angebot von ${h.eur(50000)} reichte 2026 nur in einem Engpassberuf und reicht 2027 auch dort, weil die niedrigere Grenze bei ${h.eur(S27.engpass, 2)} liegt. Ein Angebot von ${h.eur(52000)} erfüllte 2026 die Regelgrenze, 2027 nicht mehr: Es fehlen ${h.eur(S27.regel - 52000)} im Jahr. Für Berufe außerhalb der Engpassliste muss das Gehalt also mitwachsen. Für die übrigen Bedingungen, den Weg zur Niederlassungserlaubnis nach ${h.n(K.P.ne.blauMonate)} oder ${h.n(K.P.ne.blauMonateB1)} Monaten und zur Einbürgerung, ändert sich 2027 nichts; Einzelheiten unter ${h.a('blaue-karte', 'Blaue Karte EU')} und ${h.a('niederlassungserlaubnis', 'Niederlassungserlaubnis')}.</p>
<h2>So vergleichen Sie Ihr Gehalt richtig</h2>
<p>Maßgeblich ist das Bruttojahresgehalt, das im Arbeitsvertrag steht, nicht das Nettogehalt und nicht der Stundenlohn. Bei zwölf Monatsgehältern brauchen Sie 2027 im Regelfall mindestens ${h.eur(S27.regel / 12)} im Monat, in einem Engpassberuf ${h.eur(S27.engpass / 12, 2)}. Ein fest zugesagtes dreizehntes Gehalt zählt in der Regel mit, ein freiwilliger Bonus ohne Zusage meist nicht. Liegt Ihr Gehalt nur über der niedrigeren Grenze, muss die Bundesagentur für Arbeit zustimmen und prüft, ob die Arbeitsbedingungen denen vergleichbarer deutscher Beschäftigter entsprechen. Daneben verlangt die Blaue Karte einen deutschen, anerkannten oder vergleichbaren ausländischen Hochschulabschluss und ein Arbeitsangebot, das zu dieser Qualifikation passt. Der Rechner oben vergleicht nur das Gehalt: Wählen Sie dort das Jahr, in dem die Behörde voraussichtlich entscheidet, und prüfen Sie beide Fälle, wenn der Antrag um den Jahreswechsel herum läuft.</p>
`,
  },
  en: {
    slug: 'eu-blue-card-germany-salary-2027',
    nav: 'Blue Card salary 2027', card: `From January 2027: €${en(S27.regel)} or €${en(S27.engpass, 2)}`,
    title: `EU Blue Card Germany Salary 2027: the €${en(S27.regel)} Threshold`,
    description: `EU Blue Card Germany salary 2027: from 1 January a gross €${en(S27.regel)} a year, or €${en(S27.engpass, 2)} in shortage jobs. Comparison with 2026, source and salary check.`,
    h1: 'EU Blue Card Germany salary 2027: the new minimum salaries',
    intro: 'Enter your gross annual salary: the calculator checks it against the 2027 Blue Card thresholds. The year 2026 can still be selected in the calculator.',
    resume: `The minimum salary for an EU Blue Card in Germany rises on 1 January 2027 to €${en(S27.regel)} gross a year. In shortage occupations such as medicine, engineering and IT, and for graduates whose degree is at most three years old, the lower threshold of €${en(S27.engpass, 2)} applies. Both amounts come from section 18g of the Residence Act, which requires 50 percent or 45.3 percent of the contribution ceiling of the statutory pension insurance. That ceiling is €${en(S27.bbg)} a year in 2027, or €${en(S27.bbg / 12)} a month; the Bundesrat approved the 2027 reference values regulation on 20 November 2026, and it was promulgated in the Federal Law Gazette on 18 December 2026 (BGBl. 2026 I Nr. 387). Compared with 2026, the standard threshold rises by €${en(S27.regel - S.regel)} and the lower one by €${en(S27.engpass - S.engpass, 2)}. The Federal Ministry of the Interior also publishes the amounts in the Federal Gazette; for 2026 it did so on 2 December 2025, and we had not found the 2027 notice in the Federal Gazette by 24 December 2026; the law requires it by 31 December. It does not change the calculation.`,
    faqs: [
      { q: 'What is the EU Blue Card minimum salary in Germany for 2027?', a: `From 1 January 2027, €${en(S27.regel)} gross a year in the standard case and €${en(S27.engpass, 2)} in shortage occupations and for recent graduates. These are 50 and 45.3 percent of the pension contribution ceiling of €${en(S27.bbg)}, as section 18g of the Residence Act requires. Over twelve salaries the standard threshold is €${en(S27.regel / 12)} a month.` },
      { q: 'Is a contract at the 2026 salary still enough in 2027?', a: `Not necessarily. A contract at €${en(S.regel)} met the standard threshold in 2026 but is €${en(S27.regel - S.regel)} short in 2027. If you apply at the end of 2026, ask the foreigners’ authority which threshold it will apply when it decides, and have the salary in the contract raised if needed. An extension is normally checked against the threshold in force at that time.` },
      { q: 'When does the Interior Ministry publish the 2027 figures?', a: 'The Federal Ministry of the Interior publishes the minimum salaries under section 18g(7) of the Residence Act in the Federal Gazette every year; for 2026 it did so in its notice of 2 December 2025. We had not found the 2027 notice in the Federal Gazette by 24 December 2026; the law requires it by 31 December. The amounts already follow from the law and the adopted contribution ceiling.' },
    ],
    body: (h) => `
<h2>EU Blue Card salary: 2026 and 2027 compared</h2>
${h.table(['Threshold', String(B.jahr), String(S27.jahr), 'Rise'], ROWS(h, 'en'), 'EU Blue Card minimum salaries under section 18g AufenthG, gross per year.', ['l', 'r', 'r', 'r'])}
<p>How it is worked out: ${h.src('aufenthg18g', 'section 18g of the Residence Act')} sets shares of the contribution ceiling, not fixed amounts. The 2027 ceiling is in the ${h.src('drv-bbg-2027', '2027 social insurance reference values')}, the 2026 one in the ${h.src('drv-bbg', '2026 reference values')}. The Interior Ministry confirmed the 2026 figures in its ${h.src('bmi-blau-2026', 'notice of 2 December 2025')}; the 2027 notice will follow, and we will check it as soon as it appears.</p>
${h.mini('blau', { p: ['g', 'eng'], d: { g: 52000, jahr: String(S27.jahr) }, t: 'Is your salary enough in 2027?' })}
<h2>Who the new threshold affects</h2>
<p>Anyone planning around a salary just above the 2026 threshold can easily fall below it in 2027. An offer of ${h.eur(50000)} was only enough in a shortage occupation in 2026, and still is in 2027, since the lower threshold is ${h.eur(S27.engpass, 2)}. An offer of ${h.eur(52000)} met the standard threshold in 2026 but no longer does in 2027: it is ${h.eur(S27.regel - 52000)} a year short. Outside the shortage list, the salary has to grow with the threshold. The other conditions, and the route to a settlement permit after ${h.n(K.P.ne.blauMonate)} or ${h.n(K.P.ne.blauMonateB1)} months and to citizenship, do not change in 2027; see ${h.a('blaue-karte', 'EU Blue Card')} and ${h.a('niederlassungserlaubnis', 'settlement permit')}.</p>
<h2>How to compare your salary correctly</h2>
<p>What counts is the gross annual salary written in the employment contract, not the net salary and not the hourly rate. Over twelve monthly salaries you need at least ${h.eur(S27.regel / 12)} a month in 2027 in the standard case, or ${h.eur(S27.engpass / 12, 2)} in a shortage occupation. A thirteenth salary promised in the contract usually counts; a discretionary bonus usually does not. If your salary only clears the lower threshold, the Federal Employment Agency has to approve and checks that working conditions match those of comparable German employees. The Blue Card also requires a German, recognised or comparable foreign university degree and a job offer that matches it. The calculator above only compares the salary: choose the year in which the authority is likely to decide, and check both cases if your application runs over the turn of the year.</p>
`,
  },
});
