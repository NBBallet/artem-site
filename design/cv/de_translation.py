"""DE-Übersetzung des CV (30.11.2026): Index = Position des Strings in copy.json["en"]
(Reihenfolge der Blätter). Nur Übersetzung der EN-Texte, kein neuer Inhalt.
`python3 design/cv/de_translation.py` schreibt copy.json["de"]; danach
`python3 design/cv/gen.py --ts-only`."""
import json, pathlib
HERE = pathlib.Path(__file__).parent
T = {
0: "KÜNSTLERISCHER LEBENSLAUF · 2026",
1: "Choreograf",
3: "Ein makelloser Weg würde Ihnen nichts sagen.\nMeiner war eine Achterbahn. Genau dort wurden Handwerk und Stil geschmiedet.",
4: "PDF herunterladen (EN)",
5: "CV auf einer Seite · PDF (EN)",
6: "Zurück zur Website",
7: "Portfolio, Videos und Produktionsunterlagen:",
8: "Staatsangehörigkeit", 9: "ukrainisch",
10: "Wohnsitz", 11: "Frankreich, seit 2026",
12: "Aktiv seit",
14: "POSITION",
15: "Zwei Schulen, eine Richtung",
16: "Geformt hat mich die ukrainische Schule des Schaffens: Struktur, Narration, große Besetzungen, die Disziplin großer Projekte und Produktionen. Neben der Arbeit trainierte ich täglich nach der Waganowa-Methode. Den Rest lernte ich von meinen New Yorker Kollegen: vier Jahre tägliches Training in der Technik von Complexions und Balanchine bei den Lehrern der Kompanie von Dwight Rhoden und Desmond Richardson sowie eine Rolle in „The Great Gatsby“ in der Choreografie von Rhoden. Meine Bewegungssprache liegt am Treffpunkt dieser beiden Schulen, und genau diese Linie bringe ich auf die französische Bühne: europäische Tiefe mit amerikanischem Motor.\nSeit Mai 2026 lebe ich in Frankreich und tue nur eines — Ballett.",
17: "WERDEGANG",
21: "Fernsehen, mit 18",
22: "Prime Time, Live-Fernsehen. Parallel täglicher Ballettunterricht in Kyjiw.",
23: "BARON MÜNCHHAUSEN",
24: "Die erste 3D-Show der Ukraine, auf STB. Titelrolle, das Gesicht des Projekts. Premiere am 3. Dezember 2010; die Laufzeit wurde dreimal verlängert — 90 ausverkaufte Vorstellungen. Aus demselben Zyklus: Top 8 bei So You Think You Can Dance.",
25: "LITSO Dance Company",
26: "Gründung der eigenen Kompanie mit Tetiana Hordieieva. Parallel: Arbeit mit den größten Produzenten von Talentshows im postsowjetischen Raum sowie Körper- und Meditationspraxis in Kyjiw und im Senegal.",
28: "Premiere am 12. April, Oper Kyjiw. Abschlussproduktion, entstanden aus der Forschung im Senegal und in der Ukraine.",
30: "Vier Jahre tägliches Training in der Technik von Complexions und Alvin Ailey. Tänzer in der Produktion von Dwight Rhoden: Kyjiw 2014, danach Berlin, Frankfurt, Hamburg, Genf und Paris — Folies Bergère, Oktober 2017.",
31: "VORPRODUKTION DER INTERNATIONALEN TOURNEE",
32: "MOZART 25 und THE ANTS. Kyjiw, 2019. Alles bereit für die Premiere und die Tournee.",
33: "Die abgebrochene Tournee",
34: "Erst die Pandemie, dann russlands Großinvasion.",
35: "Zentralasien",
36: "Produktionsfirma mit Tetiana Hordieieva und dem, was vom Team übrig war — 5 bis 8 Tänzer.",
37: "DUSCHANBE · UN",
38: "Eröffnungszeremonie des 3. Wasserforums, 11. Juni 2024. Regierung Tadschikistans mit der UN, Staatsoberhäupter im Saal.",
39: "FRANKREICH",
40: "Uraufführung des Balletts ICARE geplant für die Spielzeit 2027/28.",
41: "UKRAINE × VEREINIGTE STAATEN",
43: "DIE IN DER UKRAINE GELEGTEN GRUNDLAGEN",
44: "Die klassische Schule — Waganowa, 2007–2012, täglicher Unterricht bei Ihor Taranushchenko, einem Schüler von Boris Bregvadze; danach die Klasse der Ersten Solisten an der Nationaloper bei Serhii Bondur.",
45: "Ballettinszenierung — Karpenko-Kary, 2011–2015. Originallibretti und Inszenierungskonzepte sowie eine Plattform für choreografische Forschung in Bühnen-, Film- und Fernsehformaten.",
46: "Dimension — Staatszeremonien und Arenen: bis zu 10.000 Zuschauer, 282 Athleten aus 30 Ländern, Delegierte aus über 70 Staaten.",
47: "WAS DIE AMERIKANISCHE SCHULE GAB",
48: "Complexions-Technik, Alvin-Ailey-Technik und die Balanchine-Methode — 2014–2018, täglich, mit dem Team des Complexions Contemporary Ballet, der Kompanie von Dwight Rhoden und Desmond Richardson.",
49: "„The Great Gatsby“ in der Choreografie von Rhoden: Tänzer in der Kompanie, besetzt beim Vortanzen unter Leitung von Rhoden und Denis Matvienko. Uraufführung im Palast „Ukraina“, Kyjiw, 2014; Paris, Folies Bergère — Oktober 2017.",
50: "Haltung der Kompanie — die Produktion ist so gebaut, dass sie für sich steht und überall auf der Welt gespielt werden kann. Das Projekt tourt weiter; mein Anteil daran endete 2018.",
51: "WO SICH BEIDE TRAFEN",
52: "THE GREAT GATSBY",
53: "Eine Besetzung, in der drei Schulen aufeinandertrafen: die Complexions-Stars aus New York, die Ersten Solisten der klassischen Schule unter Denis Matvienko und unabhängige Künstler aus der Ukraine, jeder einzeln ausgewählt. Originalmusik von Konstantin Meladze. Die Produktion wurde zum erfolgreichsten Ballett der ukrainischen Geschichte und tourt weiterhin.",
54: "UND AUF DER EUROPÄISCHEN SEITE",
55: "EDWARD CLUG · SLOWENISCHES NATIONALTHEATER MARIBOR",
56: "Tänzer in den Tourneeproduktionen von Denis Matvienko — einem Weltstar des Balletts und dem einzigen Tänzer der Welt mit vier Grand Prix internationaler Ballettwettbewerbe: Radio & Juliet (Musik von Radiohead), Quatro (nominiert für die Goldene Maske, 2010), Stabat Mater (Pergolesi). Tourneen durch die Ukraine und Europa, 2014–2018: Deutschland, Schweiz, Frankreich, Belgien, Großbritannien, Kroatien, Slowakei, Slowenien.",
57: "EINE BIOGRAFIE, KEINE NARBEN VERSTECKT",
58: "2013–2022: was aufgebaut wurde",
59: "Seit 2013 bauen die Produzentin Tetiana Hordieieva und ich unsere eigene Kompanie auf. In der Ukraine gab es keine staatliche Förderung, die es einem Choreografen ermöglicht hätte, hauptberuflich zu arbeiten; also verdienten wir das Geld dort, wo es auf dem postsowjetischen Markt war: große Fernsehproduktionen und Staatsveranstaltungen, mit den größten Produzenten von Unterhaltungs-Talentshows, darunter StarLightMedia. Parallel habe ich die Praxis nie aufgegeben — täglicher Ballettunterricht, Körper-, Meditations- und Tanzpraxis, Gaga-Technik, in Kyjiw und im Senegal.",
60: "Aus diesem Prozess ging die Produktion ANIMA hervor — uraufgeführt an der Oper Kyjiw, meine Abschlussproduktion. Bis 2019 hatten wir ein großes Team zusammengestellt: In Kyjiw war die Vorproduktion der internationalen Tournee von MOZART 25 und THE ANTS abgeschlossen. Premiere und Tournee standen bereit.",
61: "Das Projekt wurde zweimal verschoben. Zuerst die Pandemie. Dann russlands Großinvasion. Tetiana, der Rest des Teams — fünf bis acht Tänzer — und ich landeten in Zentralasien und arbeiteten dort von 2022 bis 2026. Im Mai 2026 zogen wir nach Frankreich, um uns ganz der Ballett- und Theaterproduktion zu widmen.",
62: "ZWEI STRATEGIEN UND EINE PRAXIS",
64: "Die Vertikale",
65: "Neunzehn Jahre in der härtesten Vertikale, die es gibt: Live-Übertragung, Staatszeremonien, Arenen mit zehntausend Plätzen und mehr, und Dutzende Millionen vor den Fernsehschirmen.",
67: "Das Feld",
68: "Ständige, parallele Arbeit mit einer eigenen Methode. Die Phänomenologie des Arbeitsfelds und der Theaterdramaturgie. Meine Arbeit ist es, das phänomenologische Wissen der Gruppe auf die Bühne, ins Licht zu bringen.",
70: "Die Methode",
71: "Systemaufstellungen nach Bert Hellinger, seit 2013, von innen erlernt — um sie zu einem choreografischen und dramaturgischen Werkzeug anzupassen. Meine Abschlussarbeit handelt davon.",
73: "Zusammen",
74: "Das Projekt ICARE vereint beide Strategien an einem Abend: Teil eins ist eine feste, komponierte Struktur. Teil zwei entsteht aus der Stadt, ihren Menschen und ihrem künstlerischen Milieu. Auf Grundlage des fertigen Konzepts des Balletts entwickeln wir genau das, was in Ihrer Stadt entstehen will.",
75: "VORGESCHLAGENES REPERTOIRE",
76: "Sieben Werke, durch die Vorproduktion geführt",
77: "Werk", 78: "BEGINN", 79: "Format", 80: "Musik", 81: "Status",
83: "Vivaldi · Max Richter · J.S. Bach",
84: "Abendfüllendes Ballett in zwei Akten",
85: "Verfügbar für eine Koproduktion",
88: "Einakter · Uraufführung",
89: "Verfügbar für die Uraufführung",
92: "Einakter",
93: "Verfügbar für internationale Bühnen",
96: "Einakter",
97: "Verfügbar für internationale Bühnen",
99: "L'Orchestre de Contrebasses, Marseille",
100: "Einakter · Abschlussproduktion",
101: "Tourneebereit",
104: "Zeitgenössisches Quartett",
105: "Aufführungsbereit",
108: "Abendfüllendes Ballett · originales Inszenierungskonzept",
109: "In Entwicklung",
110: "ICARE\nIgor Markevitch schrieb L'Envol d'Icare 1932 für Serge Lifar. Lifar lehnte ab: Er konnte seinen eigenen Rhythmus nicht mit der Partitur in Einklang bringen und inszenierte 1935 seinen eigenen Icare ganz ohne Musik — zu Rhythmen, die er selbst festlegte; das Schlagwerk wurde erst nach Abschluss der Choreografie hinzugefügt. Markevitchs Partitur wurde nie inszeniert. Markevitch und Lifar wurden beide in Kyjiw geboren. Die Originalfassung des Komponisten ist für zwei Klaviere und drei Schlagzeuger: sieben Sätze, 27 Minuten. Bartók hörte sie; es heißt, sie habe seine Sonate für zwei Klaviere und Schlagzeug geprägt.",
111: "MOZART 25 und THE ANTS durchliefen die Vorproduktion — Kyjiw, 2019. Premiere und Tournee wurden von der Pandemie und dann von russlands Großinvasion aufgeschoben. Die Werke stehen weiterhin bereit.",
112: "Die Projekte auf der Website ansehen →",
113: "ZUSAMMENARBEITEN · AUSZEICHNUNGEN",
114: "Ausgewählte Zusammenarbeiten",
115: "Auszeichnungen",
116: "Erster Solist als Gast, Pariser Oper und Scala — künstlerischer Leiter von „Gatsby“, tägliche Arbeit 2014–2018",
117: "Produzent, zwei Grammy Awards — Regie und Choreografie für eine Fernsehproduktion",
118: "Jazz-Legende, drei Grammy Awards und ein Tony — Choreografie und Konzept für eine Gala in Kyjiw",
119: "Komponist und Produzent — Choreografie und Regie für großangelegte Live+TV-Projekte",
120: "Fernsehen — Chefchoreograf und Regisseur der Shows",
121: "1. Platz — Internationaler Choreografenwettbewerb, Nationaloper Lwiw, 17. Juli 2015",
122: "Top 8 der Staffel — So You Think You Can Dance, Ukraine",
123: "Bronze beim Weltcup im Tanzsport, Lateinprogramm · Meister des Sports der Ukraine",
124: "PROFIL",
125: "Ausbildung",
126: "Karpenko-Kary-Nationaluniversität für Theater, Film und Fernsehen, Kyjiw, 2011–2015 — Bachelor of Arts, Theaterkunst",
127: "Fachgebiet",
128: "Ballettinszenierung · Choreografie",
129: "Produktionen",
130: "Tourneen",
131: "14+ Länder",
132: "Produzentin",
133: "Sprachen",
134: "Ukrainisch", 135: "Muttersprache",
136: "Russisch", 137: "Fließend",
138: "Englisch", 139: "Gute Gesprächskenntnisse",
140: "Französisch", 141: "Grundkenntnisse — im Aufbau",
142: "Schule",
143: "Waganowa — Ihor Taranushchenko, ein Schüler von Boris Bregvadze. Kyjiw, 2007–2012",
144: "Klasse der Ersten Solisten an der Nationaloper der Ukraine — Serhii Bondur",
145: "Tägliches Training bei Denis Matvienko — 2014–2018",
146: "Complexions · Alvin Ailey · Balanchine — Lehrer des Complexions Contemporary Ballet, 2014–2018",
147: "Italienische und französische Schule — Kostiantyn Zubach, 2018–2021",
148: "Gaga — Erez Zohar und Liliia Burdynska, Tänzer von Batsheva, 2012",
149: "Körper- und Meditationspraxis — Kyjiw und Senegal, 2013–2019",
150: "Zeitgenössischer Tanz und Physical Theatre — Totem Dance Group, Khrystyna Shyshkarova, 2009–2012",
151: "Systemaufstellungen nach Hellinger — seit 2013",
152: "OFFEN FÜR GESPRÄCHE",
153: "Was ich in Frankreich suche",
154: "Einen exklusiven Partner für die Uraufführung von ICARE.",
155: "Koproduktion von THE ANTS — abendfüllend, zwei Akte.",
156: "Einen Auftrag als Gastchoreograf, für eine Kompanie oder ein Opernhaus.",
157: "Den Aufbau eines Repertoires oder einer Kompanie von Grund auf.",
158: "Eine Residenz oder ein Labor, in dem die Feld-Methode erweitert und erprobt werden kann.",
159: "KONTAKT",
160: "Produzentin",
}
def build():
    c = json.load(open(HERE / "copy.json"))
    en = c["en"]; leaves = []
    def walk(v, setter):
        if isinstance(v, dict):
            for k in v: walk(v[k], lambda x, v=v, k=k: v.__setitem__(k, x))
        elif isinstance(v, list):
            for i in range(len(v)): walk(v[i], lambda x, v=v, i=i: v.__setitem__(i, x))
        else: leaves.append(setter)
    import copy
    de = copy.deepcopy(en)
    leaves = []
    def collect(v):
        if isinstance(v, dict):
            for k in v:
                if isinstance(v[k], (dict, list)): collect(v[k])
                else: leaves.append((v, k))
        elif isinstance(v, list):
            for i in range(len(v)):
                if isinstance(v[i], (dict, list)): collect(v[i])
                else: leaves.append((v, i))
    collect(de)
    for i, tgt in T.items():
        cont, key = leaves[i]; assert isinstance(cont[key], str), i
        cont[key] = tgt
    raw = (HERE / "copy.json").read_text(encoding="utf-8")
    assert '"de":' not in raw
    block = json.dumps(de, ensure_ascii=False, indent=2).replace("\n", "\n  ")
    i = raw.rstrip().rfind("}")
    body = raw[:i].rstrip()
    (HERE / "copy.json").write_text(body + ',\n  "de": ' + block + "\n}\n", encoding="utf-8")
if __name__ == "__main__":
    build()
