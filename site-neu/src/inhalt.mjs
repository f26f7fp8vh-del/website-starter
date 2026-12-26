// Alle Texte und Zahlen der Website. Gestaltung liegt in stil.css, Aufbau in scripts/bauen.mjs.
export const Q = {
  tvfh: { t: 'tvfh.at', j: '2026', u: 'https://www.tvfh.at/' },
  stunden: { t: 'tvfh.at, Turnstunden', j: '2026', u: 'https://www.tvfh.at/?page_id=10' },
  kontakt: { t: 'tvfh.at, Kontakt', j: '2026', u: 'https://www.tvfh.at/?page_id=14' },
  jubi: { t: 'MeinBezirk Innsbruck', j: '17.12.2026', u: 'https://www.meinbezirk.at/innsbruck/c-sport/turnverein-friesen-hoetting-feiert-jubilaeum-mit-schauturnen_a9079158' },
  portrait: { t: 'MeinBezirk Innsbruck', j: '10.11.2021', u: 'https://www.meinbezirk.at/innsbruck/c-lokales/so-modern-ist-der-turnverein-friesen-hoetting_a4998838' },
  umzug: { t: 'innsbruck-erinnert.at, Stadtarchiv Innsbruck', j: '26.10.2026', u: 'https://innsbruck-erinnert.at/festumzug-der-friesen/' },
  heim: { t: 'innsbruck-erinnert.at, Stadtarchiv Innsbruck', j: '2020', u: 'https://innsbruck-erinnert.at/das-erholungsheim-am-hoettinger-bild/' },
  stadt: { t: 'Stadt Innsbruck, Sportstätten', j: '2026', u: 'https://innsbruck.gv.at/en/freizeit/sport/sportstaetten/SP281' },
  fig: { t: 'Weltturnverband FIG, Gerätenormen', j: '', u: 'https://www.gymnastics.sport/publicdir/rules/files/en_Apparatus%20Norms%20I-III.pdf' },
  gesund: { t: 'gesundheit.gv.at', j: '2020', u: 'https://www.gesundheit.gv.at/aktuelles/bewegungsempfehlungen-neu' },
};
export const TEL = '+43 676 836 867 400', MAIL = 'info@tvfh.at', NAME = 'Friesen Hötting TurnVerein';

export const STATIONEN = [
  { id: 'halle', name: 'Die Halle', titel: 'Turnen ist mehr.', satz: 'Seit 1906 turnen in Hötting Jung und Alt gemeinsam. Geh durch unsere Halle und schau, was zu dir passt.' },
  { id: 'matte', name: 'Matte', wer: 'Kinder', titel: 'Alles beginnt mit einer Rolle.', satz: 'Rollen, springen, balancieren: Beim Kinderturnen lernen Kinder, ihrem Körper zu vertrauen.', zahl: '6 bis 10', einheit: 'Jahre', q: 'stunden', wann: 'Montag, 18:00 bis 19:15 Uhr', gut: 'Dein Kind ist jünger? Unser Obmann empfiehlt, am besten schon mit drei Jahren anzufangen. Ruf an, wir sagen dir, was möglich ist.', gq: 'portrait', schalter: ['Rolle', 'Rad', 'Handstand'], sinfo: ['Rund machen, Kinn zur Brust, abrollen und wieder aufstehen.', 'Hand, Hand, Fuß, Fuß: Alles landet auf einer Linie.', 'Arme strecken, ein Bein schwingt hoch, das zweite kommt nach.'], schild: 'Weiche Matte', ziel: 'kinder' },
  { id: 'kasten', name: 'Kasten', wer: 'Jugend', titel: 'Das Brett macht den Unterschied.', satz: 'Der gleiche Kasten, drei Sprünge. Nimm das Sprungbrett weg und schau, was mit der Flugbahn passiert.', zahl: 'ab 8', einheit: 'Jahren', q: 'stunden', wann: 'Mittwoch, 18:00 bis 20:00 Uhr', gut: 'Wer mehr will, turnt in der Leistungsriege an den Geräten.', gq: 'jubi', schalter: ['Hocke', 'Grätsche', 'Ohne Brett'], sinfo: ['Das Brett federt. Die Beine ziehen zwischen den Armen durch.', 'Das Brett federt. Die Beine schwingen links und rechts vorbei.', 'Ohne Brett reicht es hier nur bis auf den Kasten.'], schild: 'Hier federt das Brett', ziel: 'jugend' },
  { id: 'zirkel', name: 'Zirkel', wer: 'Erwachsene', titel: 'Fit für das, was du draußen vorhast.', satz: 'Beim Zirkeltraining wechselst du von Station zu Station. Die Übungen richten sich nach der Jahreszeit.', zahl: 'ab 16', einheit: 'Jahren', q: 'stunden', wann: 'Montag, Dienstag und Donnerstag. Die Uhrzeit sagen wir dir am Telefon.', gut: 'Du willst Sport studieren? Der Verein hilft bei der Vorbereitung auf die Ergänzungsprüfung am USI Innsbruck.', gq: 'portrait', schalter: ['Klettern', 'Snowboard', 'Ski'], sinfo: ['Beispiel Klimmzug: Er kräftigt Rücken, Arme und Griff.', 'Beispiel Wackelbrett: Es schult Gleichgewicht und Knie, bevor der Schnee kommt.', 'Beispiel Seitsprünge über die Langbank: Sie kräftigen die Beine und schulen das Gleichgewicht.'], schild: ['Reck', 'Wackelbrett', 'Langbank'], ziel: 'erwachsene' },
  { id: 'ringe', name: 'Ringe', wer: 'Zum Selbermachen', titel: 'Schwung ist eine Frage des Moments.', satz: 'Drück genau dann, wenn die Figur unten durchschwingt. Zu früh oder zu spät bremst.', zahl: '3,5', einheit: 'Sekunden', zinfo: 'dauert ein kleiner Schwung hin und zurück. Das ergibt sich aus der Seillänge von 3 Metern.', q: 'fig', gut: 'Geräteturnen gibt es bei uns für Jugendliche und Erwachsene.', gq: 'portrait', schild: 'Seillänge 3 Meter', ziel: 'jugend' },
  { id: 'sprossen', name: 'Sprossenwand', wer: 'Geschichte', titel: 'Jede Sprosse steht für zehn Jahre.', satz: 'Unten beginnt es 1906, oben ist heute. Zwei Sprossen leuchten rot: In diesen Jahren war der Verein zeitweise aufgelöst.', zahl: '120', einheit: 'Jahre', q: 'jubi', jahre: [[1906, 1, 'Der Turnverein wird gegründet. Hötting ist damals noch ein eigenes Dorf.'], [1921, 2, 'Staffellauf von der Arzler Scharte auf den Patscherkofel. Der Inn wird in 1 Stunde und 23 Minuten durchschwommen.'], [1950, 5, 'Nach den Auflösungen von 1943 und 1947 wird der Verein wieder gegründet.'], [2003, 10, 'Die neue Turnhalle der Volksschule Hötting steht dem Verein offen.'], [2026, 12, 'Der Verein feiert 120 Jahre mit einem Schauturnen.']], schild: '1906', ziel: 'geschichte' },
  { id: 'heim', name: 'Turnerheim', wer: 'Draußen', titel: 'Der Weg endet nicht an der Hallentür.', satz: 'Oben am Höttinger Bild steht unser Turnerheim. Hier trainieren wir im Freien und sitzen danach zusammen.', zahl: '2', einheit: 'Orte', zinfo: 'gehören zusammen: die Halle im Dorf und das Heim am Berg.', q: 'kontakt', gut: 'Auf der Wiese wird geturnt und Leichtathletik trainiert.', gq: 'portrait', schalter: ['Training', 'Zusammensitzen'], sinfo: ['Am Tag wird auf der Wiese geturnt.', 'Danach sitzt man am Tisch beisammen, bis die Lichter angehen.'], schild: ['Turnerheim, Höttinger Bild 1', 'Am langen Tisch'], ziel: 'orte' },
];

export const GRUPPEN = [
  { id: 'kinder', name: 'Kinder', alter: '6 bis 10 Jahre', titel: 'Kinder lernen, was ihr Körper kann.', text: 'Rollen, springen, schaukeln, klettern: Im Kinderturnen geht es um Freude an der Bewegung. Für jüngere Kinder rufst du am besten an.', wann: 'Montag, 18:00 bis 19:15 Uhr', bild: 1, alt: 'Zwei Kinder üben auf blauen Matten die Rolle vorwärts' },
  { id: 'jugend', name: 'Jugend', alter: 'ab 8 Jahren', titel: 'Jugendliche wagen sich an die Geräte.', text: 'Kasten, Reck und Ringe brauchen Mut und Technik. Beides wächst mit dem Training. Wer ehrgeizig ist, findet in der Leistungsriege den nächsten Schritt.', wann: 'Mittwoch, 18:00 bis 20:00 Uhr', bild: 2, alt: 'Eine Turnerin springt mit angezogenen Knien über den Kasten' },
  { id: 'erwachsene', name: 'Erwachsene', alter: 'ab 16 Jahren', titel: 'Erwachsene trainieren fürs Leben.', text: 'Geräteturnen, Zirkeltraining und Fitturnen, gemischt oder für Männer. Die Übungen passen zur Jahreszeit, etwa zum Klettern oder Skifahren.', wann: 'Montag, Dienstag und Donnerstag, Uhrzeit auf Anfrage', bild: 3, alt: 'Klimmzug am Reck beim Zirkeltraining' },
  { id: 'senioren', name: 'Seniorinnen und Senioren', alter: 'ohne Altersgrenze', titel: 'Turnen kennt kein Höchstalter.', text: 'Bei uns turnen Jung und Alt gemeinsam. Eine eigene Seniorenstunde steht derzeit nicht im Plan. Ruf an, dann finden wir die Stunde, die zu dir passt.', wann: 'Nach Absprache', bild: 6, alt: 'Turnerheim mit Wiese am Höttinger Bild' },
];
export const PLAN = [['Montag', 'Kinder', '18:00', '19:15', '6 bis 10 Jahre'], ['Montag', 'Erwachsene', '', '', 'ab 16 Jahren'], ['Dienstag', 'Erwachsene', '', '', 'ab 16 Jahren'], ['Mittwoch', 'Jugend', '18:00', '20:00', 'ab 8 Jahren'], ['Donnerstag', 'Erwachsene', '', '', 'ab 16 Jahren']];

export const CHRONIK = [
  [1906, 'Gründung', 'Der Anstoß kommt vom Deutschen Turnverein Innsbruck und vom Stemmklub Hötting. Erster Obmann ist Wilhelm Kupper. Geturnt wird anfangs in der Volksschule Mariahilf.', 'portrait'],
  [1921, 'Vom Berg in den Inn', 'Eine Staffel läuft von der Arzler Scharte auf den Patscherkofel. Der Inn wird in 1 Stunde und 23 Minuten durchschwommen.', 'jubi'],
  [1931, 'Umzug durchs Dorf', 'Zum 25. Geburtstag gibt es Wettkämpfe, Vorführungen und einen Festumzug durch Hötting.', 'umzug'],
  [1943, 'Aufgelöst', 'Im Krieg wird der Verein aufgelöst, 1947 noch einmal. In beiden Weltkriegen verliert der Verein Mitglieder.', 'portrait'],
  [1950, 'Neuanfang', 'Der Verein wird wieder gegründet.', 'portrait'],
  [1987, 'Bundesturnfest in Krems', 'Hötting ist dabei, wie bei mehreren Bundesturnfesten.', 'portrait'],
  [2003, 'Die neue Halle', 'Mit Unterstützung der Stadt Innsbruck turnt der Verein in der neuen Halle der Volksschule Hötting.', 'portrait'],
  [2026, '120 Jahre', 'Am 14. Dezember wird mit einem Schauturnen gefeiert. Die Jugend, die Leistungsriege und der Sängerbund Hötting gestalten den Abend.', 'jubi'],
];
export const WERTE = [
  ['Alle turnen mit', 'Jung und Alt turnen gemeinsam. Willkommen ist jede Altersgruppe.', 'portrait'],
  ['Gleich viel wert', 'Frauen und Männer haben im Verein denselben Stellenwert.', 'portrait'],
  ['Ehrenamt', 'Unsere Mitglieder engagieren sich freiwillig, auch für das Dorfleben in Hötting.', 'jubi'],
];
export const TEAM = [['Siggi Ploner', 'Obmann'], ['Gunnar Ploner', 'Koordinator'], ['Vivian Plangger', 'Trainerin der Turnerjugend'], ['Florian Hofstetter', 'Leistungsriege Geräteturnen']];
export const ORTE = [
  ['Turnhalle', 'Volksschule Hötting, Schulgasse 4, 6020 Innsbruck', 'Hier finden die Turnstunden statt, oberhalb des Höttinger Kirchplatzes.', 0, 'Schulgasse 4, 6020 Innsbruck'],
  ['Vereinshaus', 'Schulgasse 3a, 6020 Innsbruck', 'Unsere Vereinsadresse. Zum Verein gehört auch eine eigene Kraftkammer. Das Vereinszimmer teilen wir mit dem Ski- und Bergsportverein Hötting.', null, 'Schulgasse 3a, 6020 Innsbruck'],
  ['Turnerheim', 'Höttinger Bild 1, 6020 Innsbruck', 'Unser Haus am Wald. Auf der Wiese wird im Freien geturnt, danach bleibt man gern sitzen.', 6, 'Höttinger Bild 1, 6020 Innsbruck'],
];
