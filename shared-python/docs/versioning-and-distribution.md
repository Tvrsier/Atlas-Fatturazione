# Versioning e distribuzione

## Versioning

La distribuzione segue Semantic Versioning. Durante la fase `0.x`, ogni minor identifica una linea di compatibilità; i consumer usano vincoli espliciti come:

```text
atlas-fatturazione-contracts>=0.1,<0.2
```

Le versioni pubblicate devono essere immutabili. Package version e versioni dei payload non coincidono necessariamente.

## Fase transitoria

Finché non sarà disponibile il registry privato, i consumer possono dichiarare la dipendenza canonica per versione e usare un override locale `uv` verso `../shared-python`:

```toml
[tool.uv.sources]
atlas-fatturazione-contracts = { path = "../shared-python", editable = true }
```

Questo override dipende intenzionalmente dalla struttura del workspace e non è una configurazione di produzione. I lockfile devono essere rigenerati quando cambia la sorgente della dipendenza.

## Destinazione Forgejo

Quando il registry PyPI privato sarà disponibile:

1. pubblicare il wheel verificato con una versione immutabile;
2. configurare credenziali e indice nella CI senza inserire token nel repository;
3. rimuovere gli override locali dai consumer;
4. rigenerare i lockfile contro il registry;
5. verificare installazione e test dei consumer in ambienti puliti.

## Deployment e rollback

- Pubblicare prima il package.
- Per contratti di messaggio, distribuire il consumer backward-compatible prima del producer.
- Conservare la versione precedente nel registry.
- Il rollback applicativo deve ripristinare una coppia producer/consumer compatibile con i messaggi già in coda.
- Non eliminare una versione del package ancora referenziata da lockfile distribuiti.
