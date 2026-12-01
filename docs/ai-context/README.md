# Atlas — Baseline del contesto AI

## Aggiornamento corrente — sincronizzazione 2026-12-01

Sincronizzazione del 2026-12-01 (D-037): codice Claude, task A13–A17 e rapporti importati
in WSL; contesto WSL preservato e riportato anche in Windows. I file sincronizzati sono allineati,
le storie Git restano diverse e non sono stati creati commit. [Rapporto](runs/workspace-sync-2026-12-01.md).


## Workspace autorizzati — decisione PM del 2026-12-01 (D-024)

Sono autorevoli entrambi i workspace: `E:\Projects\Atlas-Fatturazione` (Windows) e
`/home/tvrsier/projects/Atlas-Fatturazione` (WSL). La decisione sostituisce il precedente
vincolo di esclusività WSL e il divieto di usare la copia Windows; WSL resta valido.
Per la chat corrente è selezionato il workspace Windows, dove sono presenti gli avanzamenti
Claude da revisionare. Prima di ogni attività verificare percorso reale, root Git, branch,
HEAD e working tree; non assumere copie sincronizzate né trasferire modifiche automaticamente.
Il cambio di workspace non autorizza nuovi task, accessi DB/AWS, lettura di `.env`, commit o push.

## Contenuto precedente — da leggere nel contesto della data indicata


Ricostruzione documentale del 2026-10-26, autorizzata dal PM nella chat di recupero contesto.
Base ispezionata: commit `f5ca4af8778186869d052766b6f542143e9efc30`, branch `main`.
La baseline precedente è presente nel checkout WSL al commit
`f169e13f25117da08bcd9a07a2fd328bb8698c5d`. La migrazione è verificata il 2026-10-26 partendo
con working tree pulito; gli aggiornamenti documentali correnti sono ancora da revisionare.
Il PM ha autorizzato A7 LIGHT 1, A8 HEAVY e A9 LIGHT 2 in RDY per il 27 ottobre 2026, 00:00–08:00 Europe/Rome (D-014/D-015). Nessun avvio in questa sessione, scheduler attivo o autorizzazione ad applicare la baseline a DEV.

## Workspace corrente

Fonte PM D-012/D-013 nel [registro](DECISIONS.md): repository autorevole
`/home/tvrsier/projects/Atlas-Fatturazione`, backend `backend/`, virtualenv `backend/.venv`,
FrostForge WSL2 Ubuntu 26.04 LTS, `uv` e PyCharm WSL. Percorso reale/root Git, sistema operativo
ed esistenza del virtualenv verificati senza leggere `.env` o contattare il DB.
Non usare la vecchia copia Windows se WSL è indisponibile. I report precedenti conservano
comandi Windows come prova storica, non come istruzioni da eseguire oggi.

## Ordine di lettura

1. [Policy integrale](ENGINEERING_POLICY.md) e AGENTS dei componenti interessati.
2. [Handoff generale](SESSION_HANDOFF.md): obiettivo, limiti e verifiche.
3. [Stato verificato](CURRENT_STATE.md) e [decisioni](DECISIONS.md).
4. [Requisiti e lacune A/B/C](REQUIREMENTS_AND_GAPS.md).
5. [Roadmap](ROADMAP.md), [protocollo task](tasks/README.md) e [rapporti](runs/README.md).
6. Analisi archiviate: [architettura](sources/architecture-assessment.md) e
   [documentation readiness](sources/documentation-readiness-assessment.md).

Piani correnti: [ambienti DEV/PROD e TEST differito](ENVIRONMENTS.md),
[Fake SDI leggero a supporto della verticale](FAKE_SDI_PLAN.md) e
[obiettivo autonomo futuro](AUTONOMOUS_EXECUTION.md). Sono decisioni/proposte documentate,
non configurazioni o servizi già operativi.

## Stato della conoscenza e autorità

| Etichetta | Significato | Evidenza richiesta |
| --- | --- | --- |
| Codice verificato | Comportamento letto nel checkout indicato | File, simbolo, riga indicativa e commit; test distinti dalla lettura |
| Requisito documentato | Prescrizione presente in una fonte identificata | Fonte e carattere corrente/storico; non implica implementazione o approvazione recente |
| Decisione approvata | Scelta esplicita PM o policy corrente identificata | Messaggio/atto o file; nessun identificativo di chat inventato |
| Proposta | Raccomandazione da valutare | Motivazione, dipendenze e approvazione mancante |
| Sconosciuto | Informazione non recuperata o verificata | Domanda, responsabile proposto e impatto |

A/B/C indica dove recuperare l'informazione, non maturità o permesso: **A** disponibile e
sufficiente per il requisito circoscritto; **B** fonte ufficiale esterna; **C** decisione PM
con supporto tecnico/specialistico. Un task A può essere TODO.

Le istruzioni correnti del PM prevalgono sulle policy nei limiti della policy stessa.
Il codice descrive il comportamento attuale, non approva quello futuro. Analisi e specifiche
storiche non approvano le proprie proposte. Per gli standard conta la fonte ufficiale verificata,
non il nome `latest` di una cartella.

## Manutenzione

- Aggiornare i documenti interessati quando cambia un contratto o una verità di dominio;
  referenziare schemi e runbook del proprietario anziché duplicarli.
- Usare link relativi, simboli e commit; le righe sono aiuti di navigazione.
- Registrare decisioni con data, fonte, ambito e sostituzione; non riscrivere la storia.
- Confrontare handoff, HEAD e working tree a inizio sessione; rivalidare i punti interessati.
- Solo il coordinatore indicato nell'handoff lo aggiorna. Gli esecutori scrivono rapporti separati.
- Niente segreti, fatture reali, dati cliente o trascrizioni integrali non necessarie.
- La baseline è destinata a Git; questa consegna non crea commit né certifica la produzione.

## Preservazione delle policy e conflitti

La precedente root AGENTS è stata copiata **byte per byte** in
[ENGINEERING_POLICY.md](ENGINEERING_POLICY.md) prima di ridurre il file di ingresso.
SHA-256 originale: `3049ac9ffe392559f0dc4afa26594a837d1fdd46f3489a14b36a8f9d6b884d24`.
Gli AGENTS dei quattro componenti restano invariati.

La policy conserva le regole sui repository separati. Il PM ha confermato l'architettura multirepo:
frontend, backend e workers AWS Lambda ([D-006](DECISIONS.md)). La root Git unica osservata nel
checkout non dimostra un cambiamento architetturale e non rende obsoleto il multirepo.
La precedente inferenza dell'assistente è stata corretta. L'istruzione Copilot "build only for large
changes" si applica senza annullare i gate più specifici degli AGENTS: nessuna build obbligatoria
per ogni modifica, ma build nei casi richiesti dalla policy frontend. Nessuna regola è eliminata.

## Limiti del recupero

Non trovati: `project-management/`, `.agents/` e `.codex/` del progetto, handoff nella storia Git
disponibile. `.junie/` era senza file; i percorsi globali `.codex/memory` e `.codex/memories`
controllati erano assenti. Non sono esclusi vecchi backup/chat/installazioni non accessibili.
Le decisioni non recuperate restano sconosciute.

## Verifica documentale ripetibile

Con Python 3.12+ e PyYAML disponibile nell'ambiente di verifica, dalla root:

```bash
cd /home/tvrsier/projects/Atlas-Fatturazione
python3 -I -B docs/ai-context/validate_context.py
git diff --check
```

`--initial` richiede tutti i task TODO/BLK e nessuna autorizzazione/assegnazione; ometterlo
quando il PM avrà autorizzato avanzamenti. Il controllo non scrive file, non esegue l'applicazione
e non contatta servizi esterni. PyYAML è una dipendenza del solo controllo documentale,
non è stato aggiunto ai manifest applicativi. Nella ricostruzione è stato installato in una
cartella temporanea esterna al repository. Il checker valida sintassi/chiavi duplicate,
campi, dipendenze, metadati di transizione, riferimenti locali e preservazione delle policy.
Non autentica il PM né certifica gli URL esterni.

Il checker usa Python di sistema WSL con PyYAML già disponibile; non carica l'applicazione,
non legge `.env` e non sincronizza dipendenze. Il backend resta gestito con `uv`.
I percorsi temporanei Windows dei report precedenti non sono prerequisiti WSL.
