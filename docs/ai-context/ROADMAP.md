# Roadmap incrementale — proposta

## Avanzamento corrente — 2026-12-01, D-040

A15 in REV dopo 161 test backend WSL/PG18.4 passati; A5/A14 già REV. Docker WSL disponibile,
nessun JOB o DONE attuale. Prossimo ordine tecnico consigliato: A8 (baseline Alembic su DB
isolato), quindi A16/A17 (worker/passive robusti, XML unico/XSD e Fake SDI); contratti A1/A3
in parallelo alla preparazione tecnica, senza avvii o deleghe automatiche da questa roadmap.
Il bootstrap metadata usato da A15 non completa A8. Il piano notturno del 27 ottobre resta
storico; nessuno scheduler è stato installato. [Verifiche A15](runs/A15-2026-12-01-wsl.md).


## Consegna corrente — A15 e ambiente di test, 2026-12-01

Autorizzazione generale D-038 registrata su tutti i task; i blocchi di requisiti/dipendenze
non sono stati dichiarati risolti. A15 è ora BLK per assenza del runtime PostgreSQL locale:
codice emissione/snapshot/numerazione/IVA e interfaccia implementati, prove DB ancora mancanti.
Procedura sacrificabile preparata per D-039; nessun container, migrazione o DB condiviso toccato.
16 test unitari backend e 35 frontend verdi; typecheck/build FE PASS, lint 0 errori/9 warning.
Nessun JOB o DONE attuale; i riepiloghi sotto sono storici. Backlog corrente: 16 BLK, 10 RDY, 2 REV, 10 TODO.
File di codice e documentazione allineati Windows/WSL; ambienti e storie Git restano separati.
Dettagli e limiti nel [rapporto A15](runs/A15-2026-12-01-codex.md).


Aggiornamento 2026-12-01: D-037 sincronizza i workspace. A5/A14 sono REV; A13 TODO;
A15–A17 RDY secondo fonte Cowork. Gli indirizzi C1–C10 sono D-025–D-034, con dettagli ADR
ancora aperti. Il piano A7/A8/A9 del 27 ottobre sotto è storico: nessuna nuova data o avvio
automatico autorizzato dalla sincronizzazione. [Rapporto](runs/workspace-sync-2026-12-01.md).


Approvate la baseline e le direzioni ambienti/simulazione/obiettivo autonomo D-007–D-011,
**non le implementazioni seguenti**. DEV/integrazione su KatanaLab, PROD AWS; TEST AWS differito.
D-014 autorizza A8; D-015 aggiunge A7 e A9 in RDY/LIGHT per la notte 26–27 ottobre 2026. Gli altri task restano TODO/BLK. Nessuna esecuzione attuale o scheduler attivato.

| Incremento | Risultato proposto | Prerequisiti | Accettazione | Task |
| --- | --- | --- | --- | --- |
| 0 — Contesto | Baseline, policy preservate, task e handoff | D-002–D-005 | Fonti/stati distinti, link e YAML controllati, nessuna modifica applicativa | Questa consegna documentale, fuori dal backlog iniziale |
| 0a — Baseline iniziale isolata | Nuova revisione iniziale completa, storia 0001–0014 archiviata non attiva | D-014; A7 non blocca A8, target live isolato da identificare | Modelli/storia/SQL fuori metadata confrontati; validazione temporanea e test pertinenti, mai su atlas_dev | [A8](tasks/A8.yaml) RDY/HEAVY; [A7](tasks/A7.yaml) RDY/LIGHT per consolidamento documentale |
| 1 — Decisioni/contratti | Perimetro verticale, lifecycle e consistenza; progetto fake leggero | C1–C5/C10 e fonti B mirate | Decisioni PM tracciate, F1–F6 e contratti testabili; nessuna replica SDI | [V1](tasks/V1.yaml), [A9](tasks/A9.yaml), A1–A4 |
| 2 — SDI simulato | Un percorso end-to-end persistente in DEV KatanaLab | V1, A7/A8, supporto minimo A10 e RDY PM | Criteri sotto, test deterministici senza AWS per ogni esecuzione, nessun invio reale | [V2](tasks/V2.yaml), [A10](tasks/A10.yaml) come supporto |
| 3 — Robustezza/accesso | Recovery, concorrenza, auth/tenancy definitive | C2–C4/C10 e V2 | Test tenant/crash/retry, audit e gestione incerti | [V3](tasks/V3.yaml) |
| 4 — Readiness PROD AWS | Piano infrastruttura, pipeline, qualificazione e gate operativi | C6/C9, B3/B5; validazione DEV dalla verticale | Topologia/prove proposte e autorizzazioni prima di risorse o costi | [A12](tasks/A12.yaml) |
| 5 — SDI reale | Qualificazione e operatività del canale | C6, B2/B3, V3, A12 | Adapter reale esplicito, interoperabilità osservata e procedure operative | [V5](tasks/V5.yaml) |
| 6 — Rilascio PROD AWS | Prodotto accettato nel perimetro approvato | C1–C10 pertinenti, B1/B4, A12/V5 | Fiscale, conservazione/privacy, deployment/restore/sicurezza/test osservati e approvazione PM | [V6](tasks/V6.yaml) |
| Opzionale e differito — AWS TEST | Separato da DEV solo per dataset consolidati o integrazioni non adeguatamente riproducibili | Bisogno documentato e nuova disposizione PM | Non gate obbligatorio per V1/V2/V5/V6 | [V4](tasks/V4.yaml), BLK/P2 |

Il precedente passaggio obbligatorio "AWS non produttivo prima di SDI reale" era una proposta:
è aggiornato da D-007/D-008. La rimozione del TEST obbligatorio non elimina qualificazione,
validazioni reali e gate di produzione; ne lascia il piano ad A12/V5/V6 e alle autorizzazioni PM.

Autenticazione e tenancy possono essere progettate prima/in parallelo alla simulazione;
non attendere l'accreditamento per deduplica e recovery locali. L'esecuzione parallela richiede
scope separati e assegnazione coordinata, non è autorizzata da questo documento.

## Prima verticale proposta

Fixture sintetica semplice già rappresentabile dal progetto, per esempio TD01/EUR.
Il PM decide scope e semantica minima con C1/C4/C5; nessun implicito supporto commerciale a tutti
i codici presenti negli enum. Anche il raccordo contabile va deciso esplicitamente.

```mermaid
flowchart LR
 UI[UI] --> C[Creazione persistita]
 C --> S[Snapshot PDF XML e validazione]
 S --> Q[Lavoro durevole]
 Q --> F[Sender simulato esplicito]
 F --> E[Esito simulato persistito]
 E --> T[Aggiornamento transazionale]
 T --> U[Stato consultabile UI]
```

Criteri proposti, da completare in V1 prima di RDY per V2:

1. PDF/XML riconducibili allo stesso snapshot; XML validato con pacchetto ufficiale identificato.
2. "Creata/in elaborazione" distinto da trasmissione e successivo esito; etichette da approvare.
3. Trasmissione, tentativi, correlazione ed esito persistiti e consultabili.
4. Doppia richiesta/messaggio/esito senza duplicazioni indebite; concorrenza e fuori ordine coperti.
5. Errori temporanei/permanenti distinti, retry limitati e fallimenti recuperabili.
6. Riavvio dopo acquisizione o invio senza perdita silenziosa; risposta persa marcata incerta,
   senza promessa di exactly-once esterno e senza ritrasmissione cieca.
7. Isolamento tenant per ogni operazione e prova negativa di accesso.
8. Fake esplicito, nessun fallback silenzioso in configurazione reale; nessuna chiamata SDI reale.
9. Scenari di successo, rifiuto simulato, timeout, duplicato e recupero riproducibili.
10. Contratti FE/BE/worker sincronizzati, test/build pertinenti osservati e documentati.

Un simulatore verifica orchestrazione e recovery, non certifica interoperabilità o regole fiscali.
Snapshot/outbox/stati specifici sono proposte da dettagliare, non schema DB già approvato.

## Documenti prima delle implementazioni dipendenti

- Baseline rilascio e matrice fiscale (C1/B1).
- Lifecycle, numerazione e immutabilità (C4/C5).
- ADR identità/tenant/auth (C2/C3).
- Contratto SDI/esiti con manifest delle fonti (B2/B3/C6).
- Specifica consistenza, idempotenza, risultato incerto e riconciliazione (A3/C10).
- ADR AWS e obiettivi operativi, runbook rilascio/restore (C9/B5).
- Policy dati/conservazione e testi legali approvati (C8/B4).

La creazione di questi documenti è pianificata nei task; non è svolta per supposizione nella baseline.

## Ordine consigliato dei primi task — non autorizzazione

1. LIGHT 1 — A7 RDY: consolidamento documentale DEV, runbook/evidenze PM e checklist TLS/permessi/isolamento; nessuna connessione, lettura .env o modifica servizi.
2. HEAVY — A8 RDY: nuova baseline indipendente e archivio non attivo. Validazione solo su target temporaneo sicuro; se servono nuove autorizzazioni, statico poi BLK. A7 non è gate e non deve risultare DONE.
3. LIGHT 2 — A9 RDY: solo progettazione Fake SDI leggero riusando codice esistente; nessuna implementazione e nessuna decisione tecnica approvata per deduzione.
4. C1/C4/C5/C10 e B2/A1/A3: chiudere i soli contratti/scenari necessari; V1 incorpora A9.
5. A10: implementazione minima del supporto fake dopo A9/V1; poi V2 con integrazione DEV.

[Piano del fake](FAKE_SDI_PLAN.md): successo, scarto, timeout dopo ricezione e notifiche simulate;
niente DB dedicato, UI, emulazione generale AWS o replica SOAP SDI completa.

## Obiettivo autonomo separato

[A11](tasks/A11.yaml) documenta il futuro obiettivo 00:00–08:00 Europe/Rome, fino a due job leggeri
e uno pesante, riserva del 40% settimanale e revisione umana obbligatoria. Scheduler/controllo quota
non implementati; non prerequisito della verticale. [Questioni aperte](AUTONOMOUS_EXECUTION.md).

## A8 — autorizzazione notturna, senza avvio

Finestra di intento 00:00–08:00 Europe/Rome, prossimo turno autorizzato, slot HEAVY e riserva
settimanale 40% secondo la policy. Nessuna automazione o prenotazione quota implementata qui.
Il coordinatore verifica condizioni operative prima del claim; solo RDY→JOB, poi REV se completo
o BLK se mancano permessi/target per il live. Nessun DONE, commit/push automatico o applicazione
DEV. Il fatto che atlas_dev sia vuoto non lo rende un database temporaneo sacrificabile.

## Piano PM per la notte 26–27 ottobre 2026 — D-015

Finestra unica: **27 ottobre 2026, 00:00–08:00 Europe/Rome**. I nomi degli slot
non assegnano orari individuali né autorizzano esecuzione simultanea.

| Slot | Task | Obiettivo | Stato |
| --- | --- | --- | --- |
| LIGHT 1 | [A7](tasks/A7.yaml) | Consolidamento documentale configurazione DEV | RDY |
| HEAVY | [A8](tasks/A8.yaml) | Nuova baseline Alembic, validazione solo isolata | RDY |
| LIGHT 2 | [A9](tasks/A9.yaml) | Progettazione Fake SDI leggero | RDY |

Nessuna dipendenza reciproca: l’ordine sopra è il piano di slot, non una nuova catena DONE.
Prima dei claim il coordinatore verifica stato Git, assegnazioni, disponibilità della finestra e
riserva quota 40%; nessuna quota disponibile è stata verificata qui. Restano da risolvere fonte
quota e modalità di avvio: non promettere avvio automatico. Rapporti separati, handoff a scrittore
unico, revisione umana obbligatoria e DONE solo PM. A7/A9 non ampliano le autorizzazioni di A8.
