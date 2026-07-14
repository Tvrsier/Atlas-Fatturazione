# SDI Transmission Job v1

`SdiTransmissionJob` è il payload tra il futuro producer della trasmissione e il worker consumer.

## Identità del contratto

- `job_type`: valore costante `SDI_TRANSMISSION`.
- `job_version`: valore costante `1`.
- Il package Python e `job_version` hanno cicli di versione indipendenti.

## Campi

| Campo | Tipo | Vincolo |
| --- | --- | --- |
| `transmission_id` | stringa | Non vuota |
| `invoice_id` | stringa | Non vuota |
| `tenant_id` | stringa | Non vuota; obbligatoria per il contesto tenant |
| `document_type` | stringa | Non vuota; nessun insieme fiscale inventato dal package |
| `s3_bucket` | stringa | Non vuota |
| `s3_key` | stringa | Non vuota |
| `file_name` | stringa | Non vuota |
| `attempt` | intero | Almeno 1 e non superiore a `max_attempts` |
| `max_attempts` | intero | Almeno 1 |
| `correlation_id` | stringa | Non vuota |
| `created_at` | data/ora | Timezone obbligatoria |

I campi sconosciuti vengono rifiutati per evitare che producer e consumer divergano silenziosamente.

## Evoluzione

Un cambiamento backward-compatible può aggiungere comportamento al package senza modificare `job_version`. Un cambiamento del payload che il consumer precedente non può interpretare richiede una nuova versione del messaggio e un periodo in cui il consumer accetta entrambe le versioni.

Ordine di rollout:

1. pubblicare il package compatibile con vecchio e nuovo payload;
2. aggiornare e distribuire il consumer;
3. aggiornare il producer;
4. rimuovere il supporto precedente soltanto dopo lo svuotamento dei messaggi vecchi.
