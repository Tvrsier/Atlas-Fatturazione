# Esecuzione autonoma — obiettivo futuro, non implementazione

Aggiornamento 2026-12-01: D-037 sincronizza i workspace. A5/A14 sono REV; A13 TODO;
A15–A17 RDY secondo fonte Cowork. Gli indirizzi C1–C10 sono D-025–D-034, con dettagli ADR
ancora aperti. Il piano A7/A8/A9 del 27 ottobre sotto è storico: nessuna nuova data o avvio
automatico autorizzato dalla sincronizzazione. [Rapporto](runs/workspace-sync-2026-12-01.md).


Fonte: D-010/D-011 nel [registro](DECISIONS.md), messaggio PM del 2026-10-26.
Il [protocollo task](tasks/README.md) resta invariato: solo PM imposta RDY e DONE,
agenti soltanto RDY→JOB e JOB→REV/BLK; revisione umana obbligatoria prima dell'integrazione.

## Obiettivo approvato

- Finestra 00:00–08:00 nel contesto Europe/Rome.
- Fino a due job leggeri e uno pesante nella finestra; non obbligo di saturare la capacità.
- Preservare il 40% della quota settimanale.
- Nessuna auto-approvazione di requisiti, merge o DONE.
- Scheduler e controllo automatico della quota **non implementati**. Nessuna automazione
  creata o agenti avviati in questa sessione. I task RDY del piano D-015 sono autorizzazioni PM, non prova di schedulazione attiva.

Il limite di tre job non implica tre esecuzioni simultanee: sequenza/concorrenza restano da
progettare, compatibilmente con scope, quota e handoff a scrittore unico. La riserva del 40%
non equivale a una quota notturna fissa: contano consumo settimanale già avvenuto e altri usi.

## Informazioni necessarie prima di qualsiasi scheduler

| Questione aperta | Responsabile proposto | Vincolo |
| --- | --- | --- |
| Definizione misurabile di leggero/pesante, stima durata/costo e ordine di selezione | PM + tecnico | Non dedurre dal nome o dalla priorità YAML |
| Fonte attendibile quota, unità, settimana/reset e consumi esterni ad Atlas | PM + tecnico | Nessuna API di quota disponibile assunta; quota non letta ora |
| Controllo prima dell'ammissione, margine d'errore e comportamento se la misura manca | PM + tecnico | Raccomandazione da approvare: niente nuovi avvii senza garanzia della riserva |
| Job che supera 08:00, arresto/ripresa, ora legale e ripetizioni dello scheduler | PM + tecnico | Nessun kill automatico o semantica DST scelta implicitamente |
| Coordinamento claim/worktree, concorrenza e revisione/integration | PM + coordinatore | Protocollo RDY/JOB e singolo scrittore handoff, niente acquisizioni duplicate |

Il task [A11](tasks/A11.yaml), TODO/P2, raccoglie queste decisioni e propone un piano futuro.
Non blocca PostgreSQL DEV, il progetto del fake o la prima verticale. Non autorizza a installare
uno scheduler, modificare limiti dell'account o consumare quota con job di sviluppo.

## Piano corrente — D-015

Per la notte 26–27 ottobre 2026, finestra **27 ottobre 00:00–08:00 Europe/Rome**:
LIGHT 1 A7 (consolidamento documentale DEV), HEAVY A8 (baseline isolata), LIGHT 2 A9
(progettazione Fake SDI). Tutti RDY, nessuno acquisito. Dettagli e limiti nella
[roadmap](ROADMAP.md) e nei rispettivi YAML. Nessun parallelismo o scheduler creato dal piano.
La quota non è stata misurata; il vincolo di riserva 40% resta da verificare prima degli avvii.
