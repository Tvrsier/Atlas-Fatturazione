# Requisiti e lacune A/B/C

Origine: [readiness assessment](sources/documentation-readiness-assessment.md), chat corrente.
Gli ID originali sono conservati. Classi distinte dagli stati del backlog: nessuna voce è autorizzata
per il solo fatto di essere A. Tutti i task iniziali sono TODO o BLK, come richiesto dal PM.
Responsabili specialistici indicati come ruoli proposti, non incarichi già assegnati.

## A — Informazioni disponibili e sufficienti nel perimetro circoscritto

| ID | Attività da analizzare | Fonte | Responsabile proposto | Sblocca |
| --- | --- | --- | --- | --- |
| [A1](tasks/A1.yaml) | Consolidare API e snapshot, separando endpoint presenti/futuri | [route](../../backend/app/main.py), [Pydantic](../../backend/app/modules/invoices/schemas/api.py) | Sviluppatore | Client e contract test |
| [A2](tasks/A2.yaml) | Rendere tracciabili/riproducibili XSD e WSDL locali | [risorse](../../backend/resources/README.md), B2 | Sviluppatore | Validazione e adapter |
| [A3](tasks/A3.yaml) | Specificare deduplica, errori per record, retry limitati e conferma durevole | [policy worker](../../workers/AGENTS.md), [contratto](../../shared-python/docs/contracts/sdi-transmission-job-v1.md) | Sviluppatore | Pipeline simulata robusta |
| [A4](tasks/A4.yaml) | Piano test crash, duplicati, concorrenza e fuori ordine | [policy](ENGINEERING_POLICY.md), C4/C10 | Sviluppatore | Verifica consistenza |
| [A5](tasks/A5.yaml) | Allineare gate/toolchain a typing e validazioni richieste | [frontend AGENTS](../../frontend/AGENTS.md), [manifest](../../frontend/package.json) | Sviluppatore | Gate di rilascio |
| [A6](tasks/A6.yaml) | Riesaminare inventario, mappa e comandi eseguibili dopo il recupero | [inventario](../README.md), [handoff](SESSION_HANDOFF.md) | Sviluppatore | Onboarding riproducibile |

A6 resta TODO: questa ricostruzione aggiorna gli indici ma non dimostra l'esecuzione di tutti
i comandi operativi né approva/integrata automaticamente il task.

## B — Informazioni da fonti ufficiali

| ID | Domanda | Fonte da verificare | Responsabile proposto | Dipendenze |
| --- | --- | --- | --- | --- |
| [B1](tasks/B1.yaml) | Quali regole fiscali per i casi del rilascio? | Agenzia Entrate e normativa ufficiale | Referente fiscale + sviluppatore | C1 |
| [B2](tasks/B2.yaml) | Quale pacchetto XSD/WSDL/controlli/errori/esiti è applicabile? | Portale FatturaPA/Agenzia, materiali locali da confrontare | Sviluppatore integrazione | C1; C6 per canale reale |
| [B3](tasks/B3.yaml) | Requisiti di sicurezza, interoperabilità e qualificazione del canale? | Procedura e specifiche ufficiali SDI | Titolare canale + tecnico | C6 |
| [B4](tasks/B4.yaml) | Obblighi applicabili di conservazione/privacy/cancellazione? | Agenzia, AgID, normativa e consulenza competente | Consulente competente | C8 |
| [B5](tasks/B5.yaml) | Vincoli AWS su batch, payload, timeout, rete e recovery? | Documentazione ufficiale AWS | Sviluppatore infrastruttura | C9 per dimensionamento |

L'assessment precedente ha consultato pagine AWS/Agenzia/AgID; le aperture dirette del portale
FatturaPA hanno restituito 403. Non è verificata la versione ufficiale corrente dei pacchetti locali.
La ricostruzione non ripete né conclude la ricerca normativa.

## C — Decisioni mancanti

Le domande e le implementazioni bloccate sono nel [registro](DECISIONS.md).
File di discussione: [C1](tasks/C1.yaml), [C2](tasks/C2.yaml), [C3](tasks/C3.yaml),
[C4](tasks/C4.yaml), [C5](tasks/C5.yaml), [C6](tasks/C6.yaml), [C7](tasks/C7.yaml),
[C8](tasks/C8.yaml), [C9](tasks/C9.yaml), [C10](tasks/C10.yaml).
Tutti TODO: è richiesta analisi/discussione, non una scelta arbitraria dell'agente.

## Aggiornamento ambienti, simulazione e operatività futura

D-007–D-011 nel [registro](DECISIONS.md) definiscono DEV KatanaLab/PROD AWS/TEST differito,
fake minimale e obiettivo notturno. **C9 resta parzialmente aperta**, ma gli ambienti non sono più
sconosciuti. Scope/lifecycle/tenant/fiscalità non sono approvati da queste nuove scelte.

| Task | Classe e stato iniziale | Informazioni disponibili / mancanti | Dipendenza bloccata |
| --- | --- | --- | --- |
| [A7](tasks/A7.yaml) PostgreSQL DEV | A/C, TODO | Workspace WSL e backend/.env confermati; PostgreSQL 18.4, 100.84.1.10:5432, atlas_dev/atlas_dev_user dichiarati; TLS/permessi/isolamento e scope verifica aperti | Configurazione e futura connessione autorizzata |
| [A8](tasks/A8.yaml) migrazioni | A/C, BLK | Revisioni e wrapper disponibili; stato applicato, dati e target sacrificabile sconosciuti | Prove live upgrade/schema dopo A7 e autorizzazione |
| [A9](tasks/A9.yaml) progetto fake | A/C, TODO | Scenari/leggerezza/riuso decisi; F1–F6 nel piano tecnico ancora da risolvere | Specifica di supporto a V1 |
| [A10](tasks/A10.yaml) fake minimo | A/B/C, BLK | Implementazione futura da A9/V1/B2, nessun DB dedicato | Supporto a V2, non milestone autonoma |
| [A11](tasks/A11.yaml) obiettivo autonomo | A/C, TODO/P2 | Finestra/capienza/riserva/revisione decise; metriche quota/classi job e ammissione aperte | Scheduler futuro, non verticale DEV |
| [A12](tasks/A12.yaml) piano PROD | A/B/C, BLK | Destinazione approvata; C6/C9 e B3/B5 necessari per proposta deploy | Readiness PROD/qualificazione, senza TEST obbligatorio |

Fonti ufficiali B2/B3/B5 e norme B1/B4 restano da verificare. Il fake non replica questi sistemi:
usa solo i comportamenti necessari, con limiti espliciti. Non trattare la finestra notturna come
autorizzazione di esecuzione né presumere una API per la quota. [Piano fake](FAKE_SDI_PLAN.md),
[ambienti](ENVIRONMENTS.md), [operatività futura](AUTONOMOUS_EXECUTION.md).

## Contraddizioni da tenere visibili

| Ambito | Requisito/documento | Codice e lacuna | Criticità / confidenza |
| --- | --- | --- | --- |
| Attive | SEND nel contratto e messaggio UI | Salva READY, senza producer SDI | Bloccante / alta |
| Passive | Import idempotente nella guida | Ricerca hash senza unicità concorrente; controllo destinatario stub | Bloccante / alta |
| FatturaPA | Validazione/XSD presenti nel modulo separato | API usa altro generatore, formato/regime fissati; test su XSD locale modificato | Bloccante / alta |
| SDI/esiti | Job versionato e WSDL presenti | Fake, nessuna persistenza/transizioni o ingresso completo | Bloccante / alta |
| IVA | Periodi/riporto/snapshot documentati | Default trimestrale e date passive automatiche; movimenti anche bozze | Bloccante / alta; validità fiscale non certificata |
| Auth/tenant | Isolamento richiesto | Password condivisa di sviluppo, azienda=utente; organizzazioni/deleghe non definite | Bloccante / alta |
| Documenti | Rigenerazione da dati persistiti | Anagrafiche correnti, download ambiguo per anno; immutabilità incompleta | Bloccante / alta |
| AWS/recovery | Destinazione serverless approvata | Topologia, IaC, restore, riconciliazione e obiettivi mancanti | Bloccante / alta sul checkout |
| Conservazione | Bozze termini/privacy | Nessun contratto operativo approvato; storage non è conservazione a norma | Bloccante / alta locale, verifica esterna aperta |
| Qualità | Policy typing forte | Frontend permissivo; suite/build non eseguite nell'assessment | Alta / alta |

Evidenze per dominio: [stato corrente](CURRENT_STATE.md) e [matrice archiviata](sources/documentation-readiness-assessment.md).
Le correzioni documentali non risolvono questi difetti applicativi.
