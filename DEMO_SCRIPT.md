# SWOT Challenger: the five-minute demo

Version 2.0.1. The English script first, then the same in German.

## English

**For** a managing director, a head of strategy or a business-unit lead. **Goal:** after five minutes they can repeat one sentence: *"AI agents found what Arvento's SWOT gets wrong or leaves out, €4.9m a year at stake on 5 of 6 issues; two strategies lift its response to the market from 1.60 to 2.55, past the average, and code computed every figure."*

### The four figures at the top

| Figure | What it shows | In the demo |
|---|---|---|
| At stake a year | The expected cost of the issues the challenge priced, if nothing changes | €4.9m on 5 of 6 issues, then €3.3m, with an upside of €700k a year |
| Items challenged | How many items of the SWOT the challenge questions | 6 of 14, then 2 of 6 addressed now |
| Response to the market | The EFE score of Fred R. David's external factor evaluation; 2.50 is average | 1.60, then 2.55 |
| Session cost | What a live run of this company costs | < €0.01, a live run's estimate; this replay costs €0 (the guide adds €0.08 on Thorough) |

### Before the call

1. Chrome or Edge, full screen (F11), zoom at 100 %; other tabs closed, notifications off.
2. Walk the five steps once. The simulation needs no key.
3. Let the guide open, or start at `?guide=0` if you explain it yourself. `?scenario=s2&step=4` opens a step (the address counts from 0, so 4 is Strategise); `?lang=de` opens in German, and EN | DE switches without losing the step.
4. For a live run, bring your own Claude API key from a workspace with a spend limit. Balanced costs less than a cent.

### The five minutes

The guide's last chapter, *Show it in five minutes*, with Arvento Drives. Nothing moves on by itself: each step waits for you, and the action in **Your turn** opens the next one. → or a clicker moves on too, ← goes back. Each step names its figure in the claim at the top.

1. **Press Start the agents.** (1 min)
   "The team wrote this SWOT. Blue marks what the AI added. The key figures wait for the agents that produce them."
2. **Press Challenge this SWOT.** (1 min)
   "Red marks 6 of 14 items, and a threat nobody listed joins the SWOT."
3. **Press Next: what it costs.** (1 min)
   "The Analyst prices the issues: €4.9m on 5 of 6 issues at stake a year."
4. **Press Next: the strategies, keep the two strategies ticked and press Adopt these strategies.** (1 min)
   "The figures preview the ticked strategies. The response to the market rises from 1.60 to 2.55, past the average, and €3.3m a year is left at stake."
5. **Press Next: the summary, read it, then press Open the report.** (1 min)
   "The AI wrote the words; every figure in them comes from the code. The report takes it all with you, with the footer on every page."

### Questions you will get

**Is Arvento real?** No. The three companies and their figures are fictional; the facts around them are real, with sources dated in DATA_SOURCES.md.

**Where do the euros come from?** The Analyst gives each issue a euro range a year, in the sector's own KPIs. Code takes the midpoint times the likelihood and adds them up. It is a structured judgement, not a measurement, and the page says so.

**What does the AI decide?** Nothing. It completes, challenges and estimates; the person checks its items and chooses the strategies, and code computes every score.

**Which methods?** The factor tables and the IE matrix follow Fred R. David's Strategic Management, the TOWS matrix Heinz Weihrich (1982). The Method button explains each.

**Can it do our company?** Yes: Run it live, with your own key and public information only. Nothing is kept; the key lives in the tab's memory.

### If something goes wrong

- **The page stays on its loading screen.** It was opened from a file; use the published address or serve the folder over http.
- **A live run stops early.** The right-hand exhibit says why and what to do next; Back to a simulation goes on with the demo.
- **You pressed once too often.** Press ← to go back; the step and its figures come back as they were.
- **The PDF has no page numbers.** Firefox and Safari leave them out; save the PDF from Chrome or Edge.

## Deutsch

**Für** eine Geschäftsführerin, einen Strategiechef oder die Leitung eines Geschäftsbereichs. **Ziel:** Nach fünf Minuten können sie einen Satz wiederholen: *„KI-Agenten haben gefunden, was Arventos SWOT falsch macht oder auslässt, jährlich 4,9 Mio. € bei 5 von 6 Problemen auf dem Spiel; zwei Strategien heben die Antwort auf den Markt von 1,60 auf 2,55, über den Durchschnitt, und jede Zahl hat Code gerechnet.“*

### Die vier Kennzahlen oben

| Kennzahl | Was sie zeigt | In der Vorführung |
|---|---|---|
| Jährlich auf dem Spiel | Die erwarteten Kosten der bezifferten Probleme, wenn nichts geschieht | 4,9 Mio. € bei 5 von 6 Problemen, dann 3,3 Mio. €, mit einer Chance von 700 Tsd. € jährlich |
| Beanstandete Punkte | Wie viele Punkte der SWOT die Prüfung infrage stellt | 6 von 14, dann 2 von 6 bearbeitet |
| Antwort auf den Markt | Der EFE-Wert der externen Faktorbewertung nach Fred R. David; 2,50 ist der Durchschnitt | 1,60, dann 2,55 |
| Sitzungskosten | Was ein Live-Lauf dieses Unternehmens kostet | < 0,01 €, für einen Live-Lauf geschätzt; diese Wiedergabe kostet 0 € (der Leitfaden nennt 0,08 € für Gründlich) |

### Vor dem Termin

1. Chrome oder Edge, Vollbild (F11), Zoom 100 %; andere Tabs zu, Benachrichtigungen aus.
2. Die fünf Schritte einmal durchgehen. Die Simulation braucht keinen Schlüssel.
3. „So funktioniert's“ öffnen lassen oder mit `?guide=0` starten, wenn Sie selbst erklären. `?scenario=s2&step=4` öffnet einen Schritt (die Adresse zählt ab 0, 4 ist also Strategien), `?lang=de` startet auf Deutsch, und EN | DE wechselt, ohne den Schritt zu verlieren.
4. Für einen Live-Lauf den eigenen Claude-API-Schlüssel aus einem Workspace mit Ausgabenlimit mitbringen. Ausgewogen kostet weniger als einen Cent.

### Die fünf Minuten

Das letzte Kapitel von „So funktioniert's“, *In fünf Minuten vorführen*, mit Arvento Drives. Nichts läuft von selbst weiter: Jeder Schritt wartet auf Sie, und die Aktion unter **Sie sind am Zug** öffnet den nächsten. → oder ein Presenter geht ebenfalls weiter, ← zurück. Jeder Schritt nennt seine Zahl in der Aussage oben.

1. **Agenten starten drücken.** (1 min)
   „Diese SWOT hat das Team geschrieben. Blau zeigt, was die KI ergänzt hat. Die Kennzahlen warten auf die Agenten, die sie liefern.“
2. **Diese SWOT prüfen drücken.** (1 min)
   „Rot markiert 6 von 14 Punkten, und ein Risiko, das niemand genannt hatte, kommt hinzu.“
3. **Weiter: was es kostet drücken.** (1 min)
   „Der Analyst beziffert die Probleme: jährlich 4,9 Mio. € bei 5 von 6 Problemen auf dem Spiel.“
4. **Weiter: die Strategien drücken, die zwei angehakten Strategien lassen und Diese Strategien übernehmen drücken.** (1 min)
   „Die Kennzahlen zeigen die angehakten Strategien vorab. Die Antwort auf den Markt steigt von 1,60 auf 2,55, über den Durchschnitt, und jährlich bleiben 3,3 Mio. € auf dem Spiel.“
5. **Weiter: die Zusammenfassung drücken, sie lesen, dann Bericht öffnen drücken.** (1 min)
   „Die Worte schreibt die KI; jede Zahl darin kommt aus dem Code. Der Bericht nimmt alles mit, mit der Fußzeile auf jeder Seite.“

### Fragen, die kommen

**Gibt es Arvento?** Nein. Die drei Unternehmen und ihre Zahlen sind erfunden, die Fakten um sie herum echt, mit Quellen und Datum in DATA_SOURCES.md.

**Woher kommen die Euro?** Der Analyst gibt jedem Problem eine Euro-Spanne pro Jahr, in den Kennzahlen der Branche. Code nimmt die Mitte mal die Wahrscheinlichkeit und zählt zusammen. Das ist ein strukturiertes Urteil, keine Messung, und die Seite sagt es.

**Was entscheidet die KI?** Nichts. Sie ergänzt, prüft und schätzt; der Mensch prüft ihre Punkte und wählt die Strategien, und Code rechnet jeden Wert.

**Welche Methoden?** Die Faktortabellen und die IE-Matrix folgen Fred R. Davids Strategic Management, die TOWS-Matrix Heinz Weihrich (1982). Die Schaltfläche Methode erklärt jede.

**Geht das mit unserem Unternehmen?** Ja: Live ausführen, mit eigenem Schlüssel und nur öffentlichen Informationen. Nichts wird gespeichert; der Schlüssel bleibt im Speicher des Tabs.

### Wenn etwas schiefgeht

- **Die Seite bleibt beim Laden stehen.** Sie wurde als Datei geöffnet; die veröffentlichte Adresse nutzen oder den Ordner über http ausliefern.
- **Ein Live-Lauf hält früh an.** Die rechte Abbildung sagt, warum und was als Nächstes zu tun ist; Zurück zu einer Simulation führt die Vorführung fort.
- **Einmal zu oft gedrückt.** ← geht zurück; der Schritt und seine Zahlen kommen wieder, wie sie waren.
- **Das PDF hat keine Seitenzahlen.** Firefox und Safari lassen sie weg; das PDF aus Chrome oder Edge speichern.
