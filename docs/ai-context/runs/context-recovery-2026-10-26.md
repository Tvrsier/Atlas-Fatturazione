# Rapporto — Ricostruzione del contesto Atlas

> Rapporto storico precedente alla migrazione WSL (D-012). I percorsi e comandi Windows sotto
> documentano quell'esecuzione, non vanno usati oggi o come fallback. Istruzioni correnti:
> [ENVIRONMENTS](../ENVIRONMENTS.md) e [indice AI](../README.md).

- Task ID: CONTEXT-RECOVERY (incarico corrente autorizzato in chat, non task del backlog iniziale).
- Run ID: context-recovery-2026-10-26.
- Agente/coordinatore: agente principale della chat corrente; nessun subagente avviato.
- Autorizzazione: messaggio PM «Approvo la proposta ...» con integrazioni backlog/runs/sicurezza.
- Branch/worktree: `main`, checkout corrente del workspace Atlas-Fatturazione.
- Commit iniziale: `f5ca4af8778186869d052766b6f542143e9efc30`.
- Commit finale: nessuno creato; HEAD invariato, consegna non committata.
- Stato: consegna documentale per revisione PM; nessun DONE o integrazione auto-attribuiti.

## Scope e modifiche

Creati indice AI, policy integrale preservata, stato corrente, decisioni, lacune A/B/C,
roadmap, handoff, due analisi archiviate, protocollo task e runs, modello rapporto,
27 task YAML e controllo documentale `validate_context.py`.
Modificati soltanto root AGENTS, root README e docs/README, oltre ai nuovi file in ai-context.
Quattro AGENTS componenti invariati. Nessun codice applicativo, modello, database o AWS modificato.

## Preservazione

Root AGENTS originale copiata byte per byte prima della riduzione.
SHA-256: `3049ac9ffe392559f0dc4afa26594a837d1fdd46f3489a14b36a8f9d6b884d24`.
Verifica contenuto integrale contro `git show <base>:AGENTS.md`; controllo dei quattro AGENTS
componenti contro la base. Gli hash dei componenti misurati prima delle modifiche:

| Componente | SHA-256 |
| --- | --- |
| backend | 190d630bc953f39741c2bde1456c075dc03befc5b620ad0c3769b736a05ad16c |
| frontend | 413fa3074a32f7f2571e1c8bb2875800cca066dae95d4140483376cc1ab903e3 |
| workers | aa518119d5f7f3ffb7c786d37f690ab0c83e8f108a80fb1fc8df7370ad0d9ca3 |
| shared-python | 631b9c2b5509f5cb6744339c76c363da370234d48c9254a60f9c27c4a8a7caf6 |

## Controlli ed esiti

Eseguiti dalla root con Python bundled 3.12 e PyYAML 6.0.3 in directory temporanea:

```powershell
$env:PYTHONPATH = 'C:\Users\Tvrsier\AppData\Local\Temp\atlas-context-yaml-validator'
& 'C:\Users\Tvrsier\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -B docs/ai-context/validate_context.py --initial
git diff --check
git status --short --untracked-files=all
```

| Controllo | Esito osservato |
| --- | --- |
| Parsing PyYAML, chiavi duplicate, campi/tipi/enumerazioni | PASS, 27 file YAML |
| Stato iniziale e metadati | PASS, 14 TODO / 13 BLK; zero autorizzazioni/assegnazioni/integrazioni |
| Dipendenze e decisioni bloccanti | PASS, riferimenti validi e grafo aciclico |
| Link Markdown locali della baseline e indici modificati | PASS, 200 riferimenti dopo la rettifica multirepo richiesta dal PM |
| Policy root e quattro AGENTS componenti | PASS, confronto integrale; hash componenti invariati |
| `git diff --check` | PASS, nessun errore sulle modifiche tracciate |

Un controllo supplementare su newline ha segnalato che la policy originale non termina con
newline: mantenuto intenzionalmente, per preservare i byte. Non correggere il file preservato
come semplice formattazione. I nuovi contenuti vengono controllati separatamente.
Il checker confronta il contenuto normalizzato con Git per essere riutilizzabile dopo checkout
con diversa gestione CRLF; l'hash originale misura la copia byte-identica di questa consegna.
Gli URL esterni e l'identità dell'autore PM non sono autenticati dal checker.

## Problemi e correzioni durante la preparazione

- Primo tentativo di patch respinto perché delete/add sullo stesso percorso AGENTS non accettato:
  nessun cambiamento parziale della patch; copia policy già preservata, poi root aggiornata separatamente.
- PyYAML non disponibile nei runtime controllati. Installazione temporanea inizialmente fallita
  per DNS nel sandbox; esecuzione con accesso rete autorizzato dal sistema riuscita (PyYAML 6.0.3).
  Nessuna dipendenza applicativa cambiata. Primo generatore non trovava la libreria per differenza
  fra TEMP sandbox e TEMP host: percorso corretto; generazione successiva riuscita.
- Nessuna modifica applicativa per risolvere i difetti delle analisi.

## Decisioni richieste e conflitti

Correzione richiesta dal PM durante la consegna: il multirepo non è obsoleto. L'assistente
aveva dedotto erroneamente una decisione architetturale dalla root Git unica e dal titolo del
commit. Registrata D-006: frontend, backend e workers AWS Lambda in un progetto multirepo.
Aggiornati gli indici, baseline, task A6 e annotate le analisi storiche, preservando il dato Git
come sola osservazione del checkout. Non effettuata alcuna riorganizzazione dei repository.
Marcati storici backlog assente e piano root/Forgejo,
separati assessment/proposte/decisioni, esplicitata compatibilità delle istruzioni build Copilot
con i gate AGENTS senza eliminare regole.
C1–C10 restano aperti nel registro; B1–B5 da verificare con fonti ufficiali.
Nessuna promozione RDY/DONE. Il PM deve revisionare baseline e scegliere il primo task autorizzabile.

## Verifiche escluse e integrazione

Nessun test/build applicativo, migrazione, accreditamento, verifica live AWS/SDI,
carico, restore o verifica normativa nuova. Nessun commit, push o deployment.
`.idea/` era non tracciata all'inizio e non è stata toccata. Stato osservato: tre file tracciati
modificati (`AGENTS.md`, `README.md`, `docs/README.md`) e 41 nuovi file in `docs/ai-context/`;
nessun file applicativo modificato, nessuna modifica staged. HEAD invariato.
Nell'ultimo controllo è comparso anche `docs/ai-context.zip` non tracciato: non è stato creato,
modificato o ispezionato da questa esecuzione e non fa parte dei 41 file della consegna.
Il contesto ricostruito non è un backup della precedente installazione.
