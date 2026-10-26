# Fake SDI leggero — supporto alla prima verticale

Direzione approvata D-009 e limite D-011 nel [registro](DECISIONS.md). Stato: **da progettare,
non implementato**. Il componente supporta V1/V2 e non è una milestone indipendente.

## Perimetro approvato

- Ricevere documenti XML, validarli, mantenere lo stato delle trasmissioni e produrre notifiche/esiti simulati.
- Pochi scenari deterministici: invio riuscito, scarto, timeout **dopo aver ricevuto** il documento,
  notifiche simulate. Stato sufficiente a correlare tentativi ed esiti e riprodurre il caso incerto.
- Riutilizzare per quanto possibile FakeSdiClient, SdiClient/SdiResponse e gli strumenti XML esistenti.
- Avvio semplice, uso automatico nei test e manutenzione minima; KatanaLab per l'integrazione DEV.
- Niente DB dedicato, UI, replica completa di SDI, infrastrutture cloud/emulatori complesse,
  protocolli estesi o funzionalità non necessarie alla verticale.

Il nome "Server" non approva automaticamente SOAP completo, MTOM, mTLS, firma, riconciliazione
esterna, timer reali o una seconda applicazione complessa. Simulare esiti non attesta conformità
né certifica il canale reale.

## Riutilizzo verificato nel codice

| Elemento | Capacità attuale | Limite da non nascondere |
| --- | --- | --- |
| [FakeSdiClient](../../workers/app/common/soap/sdi_client.py), 18 | Modalità success/retry/failure; SdiResponse e Protocol già disponibili | Ignora XML/nome file, ID/data fissi, nessuno stato o notifiche; retry EI02 non è timeout dopo ricezione |
| [TransmissionSenderService](../../workers/app/transmission_sender/service.py), 29 | Legge bytes e chiama SdiClient.receive | Non persiste o riconcilia; il risultato tecnico non è un esito asincrono |
| [FatturaPAXSDValidator](../../backend/app/modules/invoices/xml/validator.py), 205 | Validazione XML con provider schema | Dipendenze/import e pacchetto ufficiale da verificare; test locali usano XSD modificato/stub |
| [DTO/generatore API](../../backend/app/modules/invoices/documents/service.py), 55 | Byte XML della fattura persistita | Percorso distinto dal modulo XML, snapshot e gate XSD da consolidare |

Riuso non significa importare indiscriminatamente `backend.app` dentro `workers.app`: entrambi
espongono il namespace `app`. Valutare il confine minimo di validazione senza refactor generale,
copiare le regole fiscali o spostare automaticamente moduli in shared-python.

## Scelte tecniche da chiudere in A9 prima di implementare

Le seguenti sono **proposte da valutare**, non decisioni PM già prese. Lo sviluppatore raccomanda
la soluzione minima; richiede decisione PM se emergono impatti materiali di scope/costo/sicurezza.

| ID | Domanda | Raccomandazione iniziale non approvata | Cosa blocca |
| --- | --- | --- | --- |
| F1 | Chiamata in-process per test e quale ingresso minimo per integrazione KatanaLab? | Conservare Protocol/test in-process; eventuale sottile ingresso HTTP solo se serve alla verticale, senza SOAP completo | Contratto/avvio del fake |
| F2 | Quanto stato deve sopravvivere e come resettarlo? | Memoria per test isolati; piccolo file locale opzionale solo se la prova di riavvio lo richiede. Niente DB dedicato | Correlazione, isolamento, aspettative restart |
| F3 | Come rendere riproducibili ID, tempo, scelte scenario e scarto? | Fixture/clock/ID controllabili; scenario esplicito per test, nessun random o attesa lunga | Test ripetibili senza errori spurii |
| F4 | Quale validatore/pacchetto usare senza nuova duplicazione? | Adapter sottile verso capacità esistenti; registrare schema e limiti, verificare B2 prima di dichiarare conformità | Gate XML e packaging |
| F5 | Come emettere/rileggere notifiche e rappresentare timeout dopo ricezione? | Trigger esplicito di test e un solo percorso di consegna/rilettura coerente con V1; stato registrato prima del timeout | Consumer esiti e scenario incerto |
| F6 | Quali limiti minimi di esposizione, payload e parallelismo in DEV? | Uso test/DEV esplicito, dati sintetici, isolamento/reset per run; decidere endpoint/bind senza pubblicazione o credenziali nuove | Avvio sicuro e test concorrenti |

Semantica minima delle transizioni/test Atlas in C1/C4/C10 e V1; non scegliere stati fiscali
per deduzione dai nomi delle modalità del fake. Nessun nuovo codice EIxx inventato per simulare timeout.

## Matrice minima proposta per V1/V2

| Scenario | Comportamento da specificare e provare | Esclusione |
| --- | --- | --- |
| Invio riuscito | XML controllato, registrazione trasmissione, risposta tecnica correlabile, successiva notifica separata | "Ricevuto" non equivale a consegnato/accettato fiscalmente |
| Scarto | Esito simulato deterministico correlato, distinguendo XML non valido da notifica di scarto successiva | Nessun catalogo completo di errori SDI |
| Timeout dopo ricezione | Conservare traccia del documento ricevuto, poi far scadere/fallire la risposta; Atlas vede incerto e può correlare la notifica | Non timeout prima della ricezione, non reinvio cieco |
| Notifiche simulate | Emissione controllata, ID coerenti; duplicazione/fuori ordine ottenibili dalla stessa fixture | Nessun broker/timer/workflow engine aggiuntivo solo per il fake |

La persistenza di fatture/trasmissioni/esiti **Atlas** resta nella verticale. La durata dello stato
del fake è una scelta di testing esplicita, non una promessa di recovery dello SDI reale.

## Task

[A9](tasks/A9.yaml) TODO: progetto breve con scelte F1–F6, riuso, scenari e modalità d'avvio/reset.
[A10](tasks/A10.yaml) BLK: futura implementazione minima, subordinata ad A9/V1 e RDY PM.
[V2](tasks/V2.yaml) integra il supporto del fake; nessun progetto separato di simulazione generale.
Non sono stati avviati server, importato il backend o eseguiti test applicativi in questa fase.
