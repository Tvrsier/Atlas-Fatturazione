# Archivio — Documentation Readiness Assessment

## Provenienza

Fonte: risposta dell'assistente alla richiesta PM «eseguire un Documentation Readiness Assessment
dell'intero progetto Atlas-Fatturazione», nella chat corrente dopo l'analisi architetturale.
Trasposizione strutturata del 2026-10-26; **non export verbatim**. Nessun permalink inventato.
La base Git è quella riconfermata nella ricostruzione: `f5ca4af8778186869d052766b6f542143e9efc30`.
Le raccomandazioni non sono approvazioni; la ricostruzione documentale successivamente approvata
non autorizza sviluppo, infrastruttura o norme fiscali per inferenza.
**Rettifica successiva del PM:** progetto multirepo con frontend, backend e workers AWS Lambda.
L'inferenza dell'assistente di un multirepo superato era errata; la root Git unica è soltanto
un'osservazione sul checkout. [D-006](../DECISIONS.md) prevale sull'interpretazione originale.

## Risposta originale

Informazioni sufficienti per proseguire diversi interventi tecnici e una verticale dimostrativa;
insufficienti per completare responsabilmente il prodotto di produzione. Servono decisioni C
e verifica delle fonti B. Scope, lifecycle, tenant, auth, canale, conservazione e obiettivi operativi
sono i principali blocchi. A/B/C identifica la provenienza della soluzione, non stato implementativo.

## Documentazione e contraddizioni

Buona distinzione di fonti correnti/storiche nell'[inventario](../../README.md), 7,
e nell'[indice backend](../../../backend/docs/README.md), 11. Non individuati ADR formali o baseline
completa del rilascio. Backlog citato ma assente. [README](../../../README.md), 19.
API descrittive comprendono invio email/PEC, upload e deleghe, non implementati come contratti
SDI dalle route: [API](../../../backend/docs/api-endpoints.md), 376;
[registrazioni](../../../backend/app/main.py), 54.

Snapshot divergenti: frontend richiede savePaymentProfile, Pydantic lo rende opzionale;
alias esigibilità diversi; TD29 presente nell'enum ma non nei due snapshot POST:
[FE schema](../../../frontend/docs/invoices.post.schema.json), 8;
[BE schema](../../../backend/docs/invoices.post.schema.json), 142;
[Pydantic](../../../backend/app/modules/invoices/schemas/api.py), 192;
[enum](../../../backend/app/modules/invoices/domain/enums.py), 53.
L'assessment aveva indicato una contraddizione fra README multirepo/futura root e root Git unica;
questa interpretazione è rettificata sopra, senza cancellare la provenienza del rilievo originale.

## Matrice di copertura originale, sintetizzata

Confidenza riferita alla lettura locale, non a conformità o maturità.

| Dominio | Disponibile / implementato | Lacuna | Classe | Criticità / confidenza |
| --- | --- | --- | --- | --- |
| Attive | Contratto, Decimal, persistenza | Lifecycle, emissione, correzione, numerazione; SEND→READY | A/B/C | Bloccante / alta |
| Passive | Guida, import/hash/IVA | Ingresso SDI, destinatario, matching, S3, eccezioni | A/B/C | Bloccante / alta |
| FatturaPA | Converter/calcolatore/XSD/test separati | Generatore API diverso, FPR12/RF01 fissi, perimetro fiscale | A/B/C | Bloccante / alta |
| SDI | Job, SQS/S3, protocollo/fake | Producer, reale, persistenza e canale qualificato | A/B/C | Bloccante / alta |
| Esiti | WSDL e riferimenti | Parser, correlazione, archivio, transizioni e azioni utente | A/B/C | Bloccante / alta |
| IVA | Formula saldo/riporto, periodi e snapshot | Trimestrale/date automatiche; movimenti immediati vs futura approvazione SDI | A/B/C | Bloccante / alta locale |
| Auth | JWT/sessionStorage, utente attivo | Password condivisa; credenziale individuale/lifecycle assenti | A/C | Bloccante / alta |
| Tenancy | Query/download per company_id | User=azienda, ruoli/deleghe non definiti, worker senza check relazioni | A/C | Bloccante / alta |
| Documenti | Download, errori, file atomici | Snapshot corrente, numero ambiguo, raccordo AWS | A/C | Bloccante / alta |
| Conservazione/privacy | Bozze esplicite | Processo/responsabilità/retention/export/cessazione | B/C | Bloccante / alta locale, media quadro esterno |
| AWS | Direzione PM e consumer parziale | Topologia, IAM, rete, certificati, DB, allarmi/recovery | A/B/C | Bloccante / alta sul checkout |
| Deployment/qualità | Avvio, test, versioning package | Runbook/pipeline/restore/RPO-RTO; typing permissivo | A/C | Bloccante / alta |
| Altre UI | Pagine presenti | Mock non equivale a scope rilascio | C | Alta / alta |

Evidenze per dominio: [creazione](../../../backend/app/modules/invoices/services/invoice_service.py), 73;
[import](../../../backend/app/modules/passive_invoices/services/passive_invoice_import_service.py), 145;
[generatore API](../../../backend/app/modules/invoices/documents/xml_generator.py), 18;
[sender](../../../workers/app/transmission_sender/handler.py), 15;
[WSDL](../../../backend/resources/SDIcoop/schemas/latest/TrasmissioneFatture_v1.1.wsdl), 40;
[guida IVA](../../../backend/docs/vat_and_passive_invoices_README.md), 118, 232;
[login](../../../backend/app/modules/auth/router.py), 205;
[documenti](../../../backend/app/modules/invoices/documents/service.py), 154;
[privacy](../../../frontend/src/docs/privacy_it.md), 62;
[config typing](../../../frontend/tsconfig.app.json), 19;
[deleghe mock](../../../frontend/src/pages/Delegations.tsx), 11.

## Garanzie di produzione esaminate

- Stati fattura/trasmissione non raccordati; nessuna matrice evento/precondizioni/permessi/effetti.
- Idempotenza/retry richiesti dalla policy, non implementati dal sender; tentativi nel job
  non controllano il processing. [handler](../../../workers/app/transmission_sender/handler.py), 25.
- Riconciliazione assente per risposta persa, eventi anticipati/duplicati e divergenza locale.
- XSD test locale aggiunge elementFormDefault=qualified e importa firma stub con skip:
  [fixture](../../../backend/tests/test_xml/conftest.py), 37;
  [schema locale](../../../backend/resources/invoices/schemas/fattura_pa_latest/Schema_VFPR12_v1.2.3_local.xsd.xml), 2;
  [stub](../../../backend/resources/invoices/schemas/fattura_pa_latest/xmldsig-stub.xsd), 11.
  Test locali non provano output reale conforme al pacchetto ufficiale né firma crittografica.
- Tre WSDL importano nomi .xsd assenti esattamente a quei percorsi; esistono alcune copie .xsd.xml,
  manca la risoluzione riproducibile. [Ricezione](../../../backend/resources/SDIcoop/schemas/latest/RicezioneFatture_v1.0.wsdl), 14;
  [RiceviFile](../../../backend/resources/SDIcoop/schemas/latest/SdIRiceviFile_v1.0.wsdl), 14;
  [Trasmissione](../../../backend/resources/SDIcoop/schemas/latest/TrasmissioneFatture_v1.1.wsdl), 14.
- Snapshot/archiviazione e conservazione a norma sono problemi distinti.
- Threat model browser utile ma parziale per ingresso SDI/AWS; domini/CSP/anti-XSS ancora aperti:
  [threat model](../../security/network-and-client-state.md), 23.
- Nessuna procedura completa restore, replay/DLQ, scadenza certificati o recovery database individuata.

## Piano di recupero originale — ID conservati

| ID | Informazione/attività | Responsabile proposto | Fonte | Blocco |
| --- | --- | --- | --- | --- |
| A1 | Consolidare API e snapshot, distinguere presente/futuro | Sviluppatore | Route/Pydantic | Client e contract test |
| A2 | Rendere riproducibili XSD/WSDL e provenienza | Sviluppatore | Risorse + B2 | Adapter e validazione |
| A3 | Deduplica durevole, errori per record, bounded retry, ack dopo persistenza | Sviluppatore | Policy/contratto/AWS | Pipeline simulata |
| A4 | Test crash/concorrenza/duplicati/fuori ordine | Sviluppatore | Invarianti + C4/C10 | Consistenza |
| A5 | Allineare typing, test, packaging e migrazioni | Sviluppatore | Policy/manifest/README | Gate |
| A6 | Aggiornare inventario, repository e comandi distinguendo progetto e checkout | Sviluppatore | Checkout e chiarimento PM D-006 | Onboarding/pipeline |
| B1 | Regole fiscali dei casi inclusi | Referente fiscale + sviluppatore | Agenzia/normativa | Motore fiscale |
| B2 | XSD/WSDL/controlli/errori/esiti ufficiali applicabili | Sviluppatore integrazione | FatturaPA/Agenzia | XML/SDI |
| B3 | Sicurezza/interoperabilità/qualificazione canale | Titolare + tecnico | Procedura ufficiale | Ingresso/collaudo |
| B4 | Conservazione/privacy/cancellazione applicabili | Consulente competente | Agenzia/AgID/normativa | Policy e contratti |
| B5 | Vincoli AWS batch/timeout/payload/rete/recovery | Infrastruttura | AWS ufficiale | IaC/integrazione |
| C1 | Scope rilascio e UI mock da escludere | PM | Baseline approvata | Accettazione/stima |
| C2 | Tenant, organizzazioni, multiutente/multiazienda/deleghe | PM + tecnico | ADR | Schema e accesso |
| C3 | Identity provider o gestione interna e lifecycle | PM + tecnico | ADR | Auth definitiva |
| C4 | Congelamento/modifiche/correzioni per fase | PM + fiscale | Lifecycle | Stati/snapshot/UI |
| C5 | Assegnazione numeri/sezionali/concorrenza | PM + fiscale | Regole + B1 | Numerazione |
| C6 | Titolarità canale/certificati/accreditamento | PM | Piano operativo | SDI reale |
| C7 | Passive dubbie/non attribuite/duplicate/correzioni | PM + fiscale | Import/exception workflow | Ricezione |
| C8 | Conservazione offerta/integrata/esterna, export/cessazione | PM + consulente | Contratto e policy | Conservazione/offboarding |
| C9 | SLA, RPO/RTO, volumi, budget e incidenti | PM + tecnico | Obiettivi operativi | AWS/recovery |
| C10 | Retry manuali e incerti, audit e feedback | PM + tecnico | Workflow | Console/recovery |

Questi ruoli non erano incarichi assegnati. Sequenza raccomandata: decisioni minime, B mirate,
contratti/ADR, verticale simulata, collaudo e recovery. A1/A2/A5 possono avanzare come analisi;
nessuna autorizzazione di implementazione derivata da questa frase.

## Documenti raccomandati — non già prodotti nell'assessment

Baseline rilascio/matrice fiscale; lifecycle; ADR identità/tenant/auth; contratto SDI versionato;
specifica consistenza distribuita; ADR AWS/obiettivi operativi; policy dati/conservazione;
piano rilascio/runbook. Documenti brevi approvati prima delle implementazioni dipendenti.

## Fonti esterne consultate nell'assessment originale

- [AWS error handling SQS/Lambda](https://docs.aws.amazon.com/en_en/lambda/latest/dg/services-sqs-errorhandling.html): retry e partial batch.
- [Agenzia — conservazione](https://agenziaentrate.gov.it/portale/web/guest/aree-tematiche/fatturazione-elettronica/guida-fatturazione-elettronica/come-predisporre-inviare-ricevere-fe/come-si-conservano-fe): conservazione diversa da semplice storage.
- [AgID — gestione documentale](https://www.agid.gov.it/it/ambiti-intervento/gestione-documentale): quadro da approfondire.
- Aperture dirette delle pagine FatturaPA di documentazione SDI e FatturaPA: 403.
  Non verificata la versione ufficiale corrente dei pacchetti locali. Nessuna nuova verifica web
  effettuata dalla sola archiviazione. [Avvertenza risorse](../../../backend/resources/README.md), 15.
- PDF locali: lettura testuale selettiva di indici e riferimenti su invio/notifiche/quadratura/reinoltro,
  non lettura integrale o attestazione di aggiornamento:
  [trasmissione 3.2](../../../backend/resources/SDIcoop/documents/latest/Istruzioni-per-il-servizio-SDICoop-Trasmissione-versione3.2.pdf),
  [ricezione 3.2](../../../backend/resources/SDIcoop/documents/latest/Istruzioni-per-il-servizio-SDICoop-Ricezione-versione3.2.pdf),
  [specifiche 1.8.3](../../../backend/resources/SDIcoop/documents/latest/Specifiche-tecniche-SdI-versione-1.8.3.pdf).

## Verifiche originali e limiti

Inventario, ricerca ADR/TODO/config, confronto codice/chiamanti/modelli/migrazioni/test;
confronto JSON strutturale, nessuna chiave duplicata o ref locale irrisolto nei tre snapshot
controllati; controllo import WSDL e differenze XSD; PDF selettivi; fonti web e Git.
Non eseguite suite/build/migrazioni/validazione completa contratti/firma/interoperabilità/AWS/
restore/carico. Non verificata storia sensibile citata dall'inventario. Nessun file modificato
nell'assessment. `.idea/` preesistente non tracciata. Valutazione statica, non certificazione.
