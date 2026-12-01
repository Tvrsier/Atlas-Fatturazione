# Atlas Fatturazione — Istruzioni per gli agenti

- Il PM decide prodotto, priorità e autorizzazioni; applica giudizio ingegneristico.
- Leggi [indice del contesto](docs/ai-context/README.md),
  [policy integrale](docs/ai-context/ENGINEERING_POLICY.md),
  [handoff](docs/ai-context/SESSION_HANDOFF.md) e gli AGENTS.md dei componenti interessati.
- La policy integrale conserva tutte le regole della precedente root e resta applicabile.
- Workspace autorevoli: `E:\Projects\Atlas-Fatturazione` (Windows) e
  `/home/tvrsier/projects/Atlas-Fatturazione` (WSL), per decisione PM D-024 del 2026-12-01.
- Verifica percorso reale, root Git, branch, HEAD e working tree prima dei comandi.
  Le copie possono divergere: usa quella selezionata per il task senza sincronizzazioni automatiche.
- Non leggere, stampare, modificare o versionare `backend/.env` senza autorizzazione PM esplicita,
  neppure caricandolo implicitamente tramite l'applicazione durante attività documentali.
- Verifica codice, contratti e stato Git; non dedurre approvazioni dal codice.
- Distingui codice verificato, requisiti documentati, decisioni approvate, proposte e ignoti.
- Non inventare regole fiscali, decisioni, risultati di test o autorizzazioni.
- Preserva typing forte, Decimal, isolamento tenant, dati storici e compatibilità.
- Segui il change control della policy; niente operazioni reali non autorizzate.
- Applica [il protocollo task](docs/ai-context/tasks/README.md): solo il PM imposta RDY e DONE;
  un agente può effettuare soltanto RDY → JOB e JOB → REV/BLK.
- Una dipendenza completata o una proposta in roadmap non autorizza un task TODO/BLK.
- Scrivi rapporti separati in [runs](docs/ai-context/runs/README.md).
  Solo il coordinatore designato aggiorna l'handoff generale dopo aver raccolto i rapporti.
- Sincronizza documenti e consumer, esegui verifiche pertinenti e riferisci i limiti reali.
