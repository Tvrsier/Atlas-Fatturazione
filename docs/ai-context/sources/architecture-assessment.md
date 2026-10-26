# Archivio — Analisi architetturale Atlas e flussi SDI

## Provenienza e integrità epistemica

Fonte: risposta dell'assistente alla richiesta PM «Analizza l'architettura del progetto
Atlas-Fatturazione e ricostruisci i workflow di creazione, invio ... ed esiti SDI», nella chat
corrente, precedente al Documentation Readiness Assessment. Ricostruita in archivio il 2026-10-26.
Questa è una **trasposizione strutturata dei risultati**, non un export verbatim della chat.
Non è disponibile un permalink o un file originario: non vengono inventati.
**Rettifica successiva del PM:** Atlas è multirepo con frontend, backend e workers AWS Lambda.
La conclusione dell'assistente che la root unica contraddicesse il multirepo era un'inferenza
errata: i comandi descrivono il checkout locale, non l'architettura. Vedere [D-006](../DECISIONS.md).
Checkout delle analisi riconducibile alla base `f5ca4af8778186869d052766b6f542143e9efc30`;
la corrispondenza è stata ricontrollata in fase di recupero, non annotata come misura originaria.
Nessuna raccomandazione di questa analisi è automaticamente una decisione PM.

## Conclusione originale

Il ciclo fattura→SDI→esiti non è completo. Creazione e PDF/XML locali collegati; sender Lambda
isolato con fake, senza producer applicativo né aggiornamento persistente. Gestione esiti mancante.
La destinazione AWS serverless viene dal PM, non è infrastruttura già implementata.

## Componenti e percorso verificato

| Componente | Stato | Evidenza, simbolo e righe indicative |
| --- | --- | --- |
| Editor e creazione | Implementato | [InvoiceEditor](../../../frontend/src/pages/InvoiceEditor.tsx), executeSubmit 902; [route](../../../backend/app/modules/invoices/router.py), create_invoice 19 |
| Persistenza | Implementata | [InvoiceService](../../../backend/app/modules/invoices/services/invoice_service.py), create_invoice 73: relazioni, movimenti IVA 182, commit 185 |
| PDF/XML locali | Implementati con limiti | [service](../../../backend/app/modules/invoices/documents/service.py), generate_documents 55, get_for_download 97 |
| Async documenti | Parziale: in-process | [job](../../../backend/app/workers/invoice_documents.py), generate_invoice_documents_job 17, dispatcher 32; MAX_ATTEMPTS=3 |
| Modulo XML separato | Presente, non raccordato al generatore API | [FatturaPAService](../../../backend/app/modules/invoices/xml/service.py), generate_xml 43; [validator](../../../backend/app/modules/invoices/xml/validator.py), validate_xml_string 205 |
| Job SDI | Implementato come contratto | [SdiTransmissionJob](../../../shared-python/src/atlas_fatturazione/contracts/sdi.py), 11 |
| SQS/S3 sender | Parziale | [handler](../../../workers/app/transmission_sender/handler.py), 15; [S3 wrapper](../../../workers/app/common/aws/s3_client.py), read_bytes 15 |
| SDI reale | Non sviluppato nel codice esaminato | [SdiClient/FakeSdiClient](../../../workers/app/common/soap/sdi_client.py), 14, 18; handler istanzia fake a riga 20 |
| Preparazione/pubblicazione/persistenza invii | Mancante nel percorso esaminato | Route creazione e sender non raccordati; [modelli](../../../backend/app/db/models/invoice.py) |
| Esiti | Mancanti ingresso, parser, archivio e transizioni applicative | [create_app](../../../backend/app/main.py), router 54–56; WSDL soltanto di riferimento |
| AWS riproducibile | IaC non individuata nel checkout | Inventario file; non ispezionato account AWS esterno |

```mermaid
flowchart TD
 UI[Editor: bozza o invia] --> API[POST invoices]
 API --> VALID[Pydantic e Decimal]
 VALID --> DB[(Fattura e relazioni)]
 DB --> RESP[201 DRAFT oppure READY]
 RESP --> MSG[UI mostra inviata per mode 0]
 API --> BG[BackgroundTasks]
 BG --> DTO[DTO da dati correnti]
 DTO --> FS[PDF XML locali]
 DL[Download autenticato] --> FS
 DL -->|file assente| DTO
 DB -. preparazione mancante .-> PREP[Snapshot e trasmissione]
 PREP -. upload da collegare .-> S3[S3]
 PREP -. producer mancante .-> Q[SQS]
 S3 --> W[Lambda sender]
 Q --> W
 W --> FAKE[FakeSdiClient]
 FAKE --> RES[SUBMITTED RETRY FAILED in memoria]
 RES -. persistenza mancante .-> DB
 W -. adapter reale mancante .-> SDI[SDI]
 SDI -. ingresso e applicazione esiti mancanti .-> DB
```

## Creazione e documenti

`mode=1` è DRAFT, `mode=0` è SEND nel contratto ma diventa READY nel servizio.
L'editor mostra il successo di invio dopo il solo POST: [editor](../../../frontend/src/pages/InvoiceEditor.tsx),
933; [traduzione](../../../frontend/src/i18n/translations/it.ts), 155. L'azione invia in lista non ha
handler: [Invoices](../../../frontend/src/pages/Invoices.tsx), 411.

La creazione salva cliente, fattura, righe, riepiloghi, pagamenti, dettagli e documenti;
esegue movimenti IVA e commit, poi la route pianifica il task documentale.
`_calculate` e `_validate_calculated_totals` usano Decimal e controllano i totali:
[servizio](../../../backend/app/modules/invoices/services/invoice_service.py), 289, 317.

L'API usa `documents/xml_generator.py`, distinto da `xml/service.py`.
Il generatore separato possiede anche `save_to_s3` e nomenclatura SDI, ma non è il producer
del flusso di creazione: [save_to_s3](../../../backend/app/modules/invoices/xml/generator.py), 687.
Nel generatore API: FPR12 e RF01 fissi, progressivo da porzione UUID, fallback anagrafici,
quantità/prezzi a due decimali e nessuna validazione XSD finale:
[build_invoice_xml](../../../backend/app/modules/invoices/documents/xml_generator.py), 18, 45.
L'API ammette PA con codice a sei caratteri: [schema](../../../backend/app/modules/invoices/schemas/api.py),
87. La conformità del percorso PA non è stata certificata.

## Sender ed errori

`process_job` legge bytes S3 e chiama receive. La mappatura **codificata**, senza attribuzione
normativa aggiuntiva, è EI02→RETRY; altro errore→FAILED; ID+data→SUBMITTED;
risposta incompleta→FAILED/incomplete_sdi_response:
[service](../../../workers/app/transmission_sender/service.py), 29.
Il risultato include sdi_id/rx_date/error ma l'handler restituisce soltanto ID messaggio,
ID trasmissione e stato. Nessuna persistenza. ON_HOLD/SENDING sono enum, non macchina persistente:
[statuses](../../../workers/app/common/domain/statuses.py), 4.

## Criticità conservate

| Problema | Evidenza | Conseguenza |
| --- | --- | --- |
| RETRY restituito normalmente, senza batchItemFailures | [handler](../../../workers/app/transmission_sender/handler.py), 25–38 | Nessuna richiesta di retry parziale nel contratto standard SQS |
| Eccezioni JSON/schema/S3 non gestite per record | Stesso handler | Invocazione fallita dopo precedenti elaborazioni; ripetizione possibile |
| Nessuna deduplica/claim persistente; tentativi non governano processo | [service](../../../workers/app/transmission_sender/service.py), 29; [contratto](../../../shared-python/src/atlas_fatturazione/contracts/sdi.py), 25 | Doppia consegna richiama il client |
| Commit separato dal task in memoria; esaurimento tentativi solo log | [job](../../../backend/app/workers/invoice_documents.py), 17 | Lavoro perso senza stato durevole |
| DTO legge anagrafiche correnti; PDF/XML riusati separatamente | [service documenti](../../../backend/app/modules/invoices/documents/service.py), 73, 154 | Rigenerazione non storicamente stabile, possibili divergenze |
| Lock asyncio solo nel processo | [service](../../../backend/app/modules/invoices/documents/service.py), 27, 135 | Atomicità del file non equivale a coordinamento multiistanza |
| Download per numero senza anno/sezionale | [repository](../../../backend/app/modules/invoices/documents/repository.py), 15; [indice](../../../backend/app/db/models/invoice.py), 256 | Selezione ambigua fra fatture valide |
| Creazione senza chiave idempotenza; IntegrityError non tradotto nel servizio | [create_invoice](../../../backend/app/modules/invoices/services/invoice_service.py), 204 | Conflitti senza recupero applicativo controllato |
| Movimenti IVA anche DRAFT, sync login solo READY/ISSUED | [creazione](../../../backend/app/modules/invoices/services/invoice_service.py), 182; [sync](../../../backend/app/modules/vat/services/vat_login_sync_service.py), 41 | Lifecycle contabile incoerente da chiarire |
| tenant_id del job non verificato contro fattura/oggetto | [sender](../../../workers/app/transmission_sender/service.py), 29 | Schema non sostituisce autorizzazione |

Protezioni già presenti: download filtrato per azienda e scrittura con file temporaneo/fsync/replace.

## Esiti e passive

Mancano ingresso autenticato, archivio originale, parsing/correlazione/deduplica, eventi fuori ordine,
transazioni, storico, riconciliazione, API e UI esiti. Invoice ha predisposizioni XML/issued_at ma
non uno storico trasmissioni: [modello](../../../backend/app/db/models/invoice.py), 116;
stati DRAFT/READY/ISSUED/CANCELLED: [enum](../../../backend/app/modules/invoices/domain/enums.py), 168.

L'import passivo non è un parser esiti. Ricerca hash non protetta da indice univoco concorrente;
verifica destinatario stub e S3 TODO:
[import](../../../backend/app/modules/passive_invoices/services/passive_invoice_import_service.py),
41, 145, 213; [indice hash](../../../backend/app/db/models/invoice.py), 278.

## Dipendenze e raccomandazioni originali — non approvate

Backend FastAPI/Pydantic/SQLAlchemy/PostgreSQL; PDF Jinja2/xhtml2pdf e XML lxml.
Worker boto3/S3, contratto condiviso Pydantic e protocollo SdiClient.
Backend senza dipendenza runtime boto3/contratti condivisi; worker con override locale verso shared:
[backend manifest](../../../backend/pyproject.toml), [workers manifest](../../../workers/pyproject.toml).

Raccomandati: persistenza trasmissioni/tentativi/esiti e outbox; snapshot immutabile, unico percorso
XML validato, upload stabile; dispatch recuperabile; claim e idempotenza; retry parziali/DLQ;
archivio prima dell'ack; ingressi esiti transazionali; IaC/IAM/segreti/allarmi/runbook.
Caso centrale: SDI riceve il file ma risposta o scrittura DB si perdono. Serve riconciliazione,
non promessa di exactly-once né retry cieco. Regole fiscali/transizioni vanno verificate.

## Verifiche originali e limiti

Lettura codice/chiamanti/route/modelli/migrazioni/manifest/test, ricerche rg e stato Git.
Test scritti per creazione/download/generatori/contratto/mapping fake, ma non eseguiti:
[test sender](../../../workers/tests/test_transmission_sender.py), 47;
[test documenti](../../../backend/tests/test_invoice_documents.py), 38 (parsing, non gate XSD).
Nessuna suite/build/migrazione/AWS/SDI eseguita. Nessuna modifica file nell'analisi originale.
Stato Git originale: `.idea/` preesistente non tracciata. Root unica osservata nel checkout;
l'interpretazione originaria come contraddizione del README è rettificata sopra.
Le assenze riguardano il checkout esaminato, non infrastrutture/account esterni sconosciuti.
