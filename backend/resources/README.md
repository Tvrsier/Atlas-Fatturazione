# Risorse backend

## Runtime e test

- `invoices/schemas/fattura_pa_latest/`: copia locale degli schemi usati dalla validazione e dai test XML.
- `invoices/test/`: fixture XML sintetiche per script e verifiche locali.

Questi percorsi sono dipendenze del codice o dei test e non devono essere spostati senza aggiornare i consumer.

## Riferimenti esterni

- `SDIcoop/`: documenti, WSDL e XSD di consultazione per l'integrazione SDI.
- `accreditamentoSDI/`: nota CSR e certificati pubblici di riferimento.

Il materiale esterno non è aggiornato automaticamente. Prima di usarlo per decisioni fiscali o integrazioni di produzione occorre verificarne versione, provenienza e validità con la fonte ufficiale.

Non versionare pagine acquisite da sessioni autenticate, chiavi private, certificati client privati, credenziali o identificativi reali.
