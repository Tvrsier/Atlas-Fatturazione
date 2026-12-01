# Documentazione backend

## Riferimenti correnti

- [`api-endpoints.md`](api-endpoints.md): panoramica API condivisa; verificare sempre route e modelli Pydantic.
- [`invoices.post.schema.json`](invoices.post.schema.json): snapshot JSON della creazione fattura.
- [`vat_and_passive_invoices_README.md`](vat_and_passive_invoices_README.md): comportamento IVA e fatture passive.

## Specifiche storiche

I file seguenti descrivono richieste o piani di implementazione già eseguiti. Non devono essere usati come fonte autorevole senza confronto con codice e test:

- [`BE_PAYMENT_DETAILS_CHANGE.md`](BE_PAYMENT_DETAILS_CHANGE.md)
- [`db_startup.md`](db_startup.md)
- [`invoice_documents_backend.md`](invoice_documents_backend.md)
- [`passive_invoices_vat_summary_agent_prompt.md`](passive_invoices_vat_summary_agent_prompt.md)

Le guide specifiche del generatore XML restano accanto al relativo modulo e ai test:

- [`../app/modules/invoices/xml/README.md`](../app/modules/invoices/xml/README.md)
- [`../tests/test_xml/README.md`](../tests/test_xml/README.md)

## Regola di aggiornamento

Ogni modifica a una API deve aggiornare insieme codice, modelli, test, schema JSON applicabile e consumer frontend. Evitare nuove copie manuali dello stesso schema in repository diversi.

- [PostgreSQL sacrificabile e test senza .env](isolated-tests.md): procedura locale, non DEV/PROD.
