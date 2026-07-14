# Documentazione frontend

## Contratti consumer

- [`api-endpoints.md`](api-endpoints.md): aspettative del frontend verso l'API; non sostituisce route e modelli backend.
- [`invoices.get.schema.json`](invoices.get.schema.json) e [`invoices.post.schema.json`](invoices.post.schema.json): snapshot documentali da validare contro il backend.

## Specifiche storiche

- [`FE_PAYMENT_DETAILS_CHANGE.md`](FE_PAYMENT_DETAILS_CHANGE.md)
- [`invoice_documents_frontend.md`](invoice_documents_frontend.md)

Questi file descrivono attività di implementazione concluse o parziali. Il comportamento corrente è definito dal codice in `src/`, dai test e dal contratto esposto dal backend.

Gli schemi XML FatturaPA duplicati sono stati rimossi da questa directory: il frontend non li consuma e la copia locale usata dal prodotto appartiene al backend.
