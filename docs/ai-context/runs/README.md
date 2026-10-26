# Rapporti delle esecuzioni

Un file Markdown per esecuzione: `<task-id>-<run-id>.md`, ID univoco concordato con il coordinatore.
Usare [il modello](RUN_TEMPLATE.md). Non modificare il rapporto di un altro esecutore; annotare
rettifiche con autore/data, senza cancellare risultati precedenti. Un rapporto non autorizza lavoro.

Il coordinatore designato in [SESSION_HANDOFF](../SESSION_HANDOFF.md) è l'unico scrittore del
riepilogo generale: legge i rapporti e integra gli aggiornamenti in modo seriale. Gli altri agenti
comunicano tramite il proprio rapporto; non aprono agenti paralleli per effetto di questa policy.
Cambio coordinatore esplicito e consegna completata prima della nuova scrittura.

Campi obbligatori: task ID, run ID, agente, autorizzazione, branch/worktree, commit iniziale e
finale (o "nessuno/non committato"), scope, file modificati, controlli con comandi/esiti, verifiche
saltate, problemi, decisioni richieste, stato task e riferimento all'eventuale integrazione.
Niente segreti, dati cliente, token o dump di ambiente. DONE rimane esclusiva del PM.

Il [rapporto di ricostruzione](context-recovery-2026-10-26.md) documenta l'azione corrente
autorizzata in chat, senza creare retroattivamente un task RDY/JOB/DONE nel backlog iniziale.

## Rapporti precedenti alla migrazione WSL

Comandi PowerShell e percorsi Windows nei rapporti precedenti sono evidenze storiche,
non istruzioni correnti. Non copiarli o eseguirli come fallback; vedere [ENVIRONMENTS](../ENVIRONMENTS.md)
e l'indice corrente. I diff archiviati restano immutati, non sono script di migrazione.
