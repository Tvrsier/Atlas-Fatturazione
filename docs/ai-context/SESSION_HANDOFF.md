# Session handoff — Atlas

- Data: 2026-10-26, Europe/Rome.
- Coordinatore/scrittore unico corrente: agente principale della chat Atlas, aggiornamento ambienti/simulazione.
- Branch: `main`; HEAD base: `f5ca4af8778186869d052766b6f542143e9efc30`.
- Consegna documentale non committata; nessun task di sviluppo acquisito.

## Obiettivo e autorizzazione

Aggiornare la baseline esistente con DEV PostgreSQL KatanaLab/Tailscale, PROD AWS, TEST differito,
fake SDI estremamente leggero e obiettivo autonomo futuro. Fonte: messaggio PM del 2026-10-26
con precisazione finale sul simulatore. [D-007–D-011](DECISIONS.md).
Solo documentazione/backlog: niente codice applicativo, accessi DB/AWS, lettura/modifica segreti,
creazione credenziali, scheduler o avvio task autonomi.

## Risultati

- [Indice](README.md), [stato corrente](CURRENT_STATE.md), [requisiti A/B/C](REQUIREMENTS_AND_GAPS.md),
  [decisioni](DECISIONS.md), [roadmap proposta](ROADMAP.md).
- Analisi archiviate come trasposizioni strutturate, con provenienza, evidenze e limiti;
  non esportazioni verbatim e non decisioni approvate.
- Policy root copiata byte per byte; root AGENTS ridotta; component AGENTS invariati.
- README e inventario distinguono architettura multirepo confermata dal PM (D-006) e root Git
  unica osservata localmente; backlog assente, piano Forgejo/riordino risorse storico.
- 33 task: 17 TODO, 16 BLK; tutti senza autorizzazione, assegnazione o integrazione.
- Nessun RDY/JOB/REV/DONE; nessun agente di sviluppo avviato.
- A7/A8: PostgreSQL DEV e migrazioni; A9/A10: progetto/implementazione minima del fake come supporto V2.
- A11: futuro obiettivo notturno, non scheduler implementato; A12: piano PROD, V4 TEST eventuale.
- V1/V2 aggiornati ai prerequisiti DEV e fake; V5 non richiede più V4 obbligatorio.
- [Rapporto corrente](runs/environment-simulation-2026-10-26.md) e
  [rapporto storico di recupero](runs/context-recovery-2026-10-26.md).

## Decisioni e problemi ancora aperti

C1–C10 restano aperti: scope, tenant, auth, lifecycle, numerazione, canale, passive,
conservazione, dimensionamento AWS e riconciliazione. C9 parzialmente definita: DEV/integrazione
KatanaLab, PROD AWS e TEST differito già approvati. B1–B5 richiedono fonti ufficiali applicabili.
DB: porta/nome/versione/TLS/ruolo, stato migrazioni e target di prova isolato non verificati.
Fake: F1–F6 nel piano tecnico aperti; niente DB dedicato/UI/replica completa.
Quota: fonte/metriche/reset, classi leggero/pesante e ammissione/sforamento 08:00 da definire.
Difetti applicativi delle analisi non corretti da questa consegna.
Il PM ha corretto l'inferenza dell'assistente «multirepo obsoleto»: non ripeterla.
Frontend, backend e workers AWS Lambda restano componenti del progetto multirepo.

## Working tree e verifiche

Modifiche di recupero precedenti ancora presenti e non committate. Questa sessione cambia
soltanto documenti e YAML sotto `docs/ai-context/`; policy e validator non modificati.
`.idea/` non tracciata era
preesistente e non è stata toccata. Stato completo da ricontrollare con `git status --short --untracked-files=all`.
Nell'ultimo controllo è presente anche `docs/ai-context.zip`, non creato né modificato dall'agente.
Controlli documentali e preservazione riportati nel rapporto. Nessuna suite/build/migrazione
o verifica live SDI/AWS. Non dichiarare il prodotto verificato o pronto alla produzione.

## Prossimo passo

Revisione PM del diff documentale corrente. Primi candidati: A7 parametri/runbook DEV,
A8 revisione e futuro target migrazioni isolato, A9 progetto minimo fake; poi V1/A10/V2.
Scope/lifecycle/fiscalità necessari restano da chiudere per V1; A9 può essere discusso prima.
Il PM può rendere RDY soltanto attività con requisiti completi e fonte di autorizzazione;
nessun automatismo dalla chiusura di una dipendenza. Nessun commit/integration già effettuato.

## Regola di aggiornamento

All'avvio confrontare HEAD/working tree con questo documento. Gli esecutori futuri scrivono
rapporti univoci in runs, non questo file. Il coordinatore raccoglie i rapporti e aggiorna
serialmente dopo attività coerenti, cambi di scope/decisione/blocco e prima della consegna.
Un nuovo coordinatore va designato esplicitamente prima della scrittura; niente claim
concorrenti su checkout divergenti. Storico in Git, decisioni durevoli nel registro.
