# Rapporto — Aggiornamento documentale migrazione WSL

- Incarico CONTEXT-WSL-MIGRATION: messaggio PM di migrazione, solo documentazione.
- Coordinatore: agente principale, nessun subagente o sviluppo autonomo.
- Workspace/root Git reale: `/home/tvrsier/projects/Atlas-Fatturazione`.
- Branch main, HEAD iniziale `f169e13f25117da08bcd9a07a2fd328bb8698c5d`, working tree pulito.
- Ubuntu 26.04 LTS osservato; WSL2/FrostForge/uv/PyCharm e parametri DB dichiarati dal PM.
- Backend/.venv e file interprete presenti; nessun commit, push, deployment o transizione task.

## Modifiche

AGENTS, README e documentazione corrente indicano WSL e divieto di fallback/accesso .env.
CURRENT_STATE/ENVIRONMENTS/handoff separano fatti verificati e parametri DB dichiarati.
Registrate D-012/D-013, allineati lacune e A7, esempi Bash nei README operativi.
Rapporti precedenti annotati come storici, senza riscrivere i comandi realmente eseguiti.
Policy integrale, AGENTS componenti e diff archiviati invariati.

## Verifiche e problemi

Prima enumerazione WSL nel sandbox: Wsl/E_ACCESSDENIED. Ripetizione fuori dal sandbox riuscita.
Tutte le letture/scritture successive tramite WSL con directory autorevole esplicita;
nessun comando eseguito sulla copia Windows. `rg` assente: ricerca documentale con pathlib,
solo Markdown/YAML selezionati. PyYAML di sistema già disponibile, nessuna installazione.
Un primo script di aggiornamento ha avuto un errore di sintassi prima di qualsiasi scrittura;
corretto prima dell'applicazione delle modifiche.

Controlli eseguiti dalla root WSL, senza importare l'applicazione:

```bash
cd /home/tvrsier/projects/Atlas-Fatturazione
python3 -I -B docs/ai-context/validate_context.py --initial
git diff --check
git diff --stat
git status --short
```

- Checker: PASS, 33 YAML (17 TODO, 16 BLK), metadati e dipendenze senza cicli.
- PASS: 256 riferimenti Markdown locali, policy integrale preservata e quattro AGENTS componenti invariati.
- PASS: git diff --check; nessun test applicativo o migrazione eseguito.
- Binario uv presente in /home/tvrsier/.local/bin/uv; non risolto dal PATH della shell non-login
  di ispezione. Nessuna installazione o modifica PATH; integrazione PyCharm non collaudata.
- Le vecchie istruzioni Windows restano solo in report/diff storici, annotati come non operativi.

## Stato Git e modifica concorrente

L'agente ha aggiornato 17 file documentali tracciati e creato questo rapporto; nessun commit.
Dopo il working tree inizialmente pulito è comparsa una modifica a backend/launcher.py
(reload_dirs). Non è stata effettuata da questa esecuzione: letta soltanto nel diff, lasciata
intatta, non eseguita o verificata. Non attribuire la modifica al lavoro documentale né
ripristinarla automaticamente. Il working tree contiene quindi anche questa modifica concorrente.

## Limiti

Mai letto/stampato/modificato backend/.env; nessun import applicativo/Settings o comando che lo carichi.
Nessuna connessione PostgreSQL/Tailscale, comando Alembic, migrazione, test/build applicativo,
uv sync/install, AWS/SDI o operazione infrastrutturale. Versione e parametri PostgreSQL sono
forniti dal PM, non verificati live. Nessuna modifica a codice, dipendenze, virtualenv o servizi.
