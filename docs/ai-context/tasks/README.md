# Backlog operativo — protocollo approvato dal PM

Aggiornamento 2026-12-01: D-037 sincronizza i workspace. A5/A14 sono REV; A13 TODO;
A15–A17 RDY secondo fonte Cowork. Gli indirizzi C1–C10 sono D-025–D-034, con dettagli ADR
ancora aperti. Il piano A7/A8/A9 del 27 ottobre sotto è storico: nessuna nuova data o avvio
automatico autorizzato dalla sincronizzazione. [Rapporto](../runs/workspace-sync-2026-12-01.md).


Fonte: messaggio PM di approvazione della ricostruzione, registrato come D-003 in
[DECISIONS.md](../DECISIONS.md). Un file YAML per attività, con ID stabile e schema versione 1.
I task iniziali sono tutti TODO o BLK: non c'è alcuna autorizzazione di sviluppo autonoma.
L'aggiornamento D-007–D-011 ha aggiunto A7–A12. D-014 autorizza A8; D-015 pianifica la notte 26–27 ottobre 2026 con A7 LIGHT 1, A8 HEAVY, A9 LIGHT 2, tutti RDY. Gli altri task restano invariati.

## Stati e transizioni

| Stato | Significato |
| --- | --- |
| TODO | Da analizzare o discutere |
| RDY | Requisiti completi e attività autorizzata dal PM |
| JOB | Acquisita da un agente |
| REV | Implementazione completata, in attesa di revisione |
| BLK | Bloccata da informazioni o decisioni mancanti |
| DONE | Approvata dal PM e integrata |

Solo il PM imposta RDY e DONE. Le sole transizioni consentite agli agenti sono
**RDY → JOB** e **JOB → REV/BLK**. Nessun passaggio TODO/BLK→JOB, REV→DONE o sblocco automatico.
Un agente segnala una variazione necessaria in un rapporto e attende istruzione PM.
Il PM dispone anche riassegnazioni, riaperture o ritorni in RDY; l'agente non inventa altre transizioni.

Per RDY il PM deve indicare una fonte di autorizzazione, verificare requisiti/scope/accettazione,
dipendenze e decisioni bloccanti. Per DONE deve approvare e identificare l'integrazione.
Gli agenti possono trascrivere un'istruzione PM esplicita, registrandola come atto PM;
non possono crearne una per inferenza. Tutti i task iniziali hanno `authorization: null`.

## Campi YAML

`schema_version`, `id`, `title`, `description`, `status`, `priority`, `classification`,
`dependencies`, `scope` (in/out), `acceptance_criteria`, `references`, `blocking_decisions`,
`blocked_reason`, `owner_role`, `authorization`, `assignment`, `review`, `integration`,
`created_on`, `updated_on`, `history`. Metadato opzionale: `complexity` (`LIGHT` oppure `HEAVY`); assente significa non classificato, non LIGHT implicito.

- `classification`: lista A/B/C; le V aggregano classi diverse senza cambiare i significati.
- `priority`: P0 blocco strutturale/produzione, P1 consolidamento, P2 secondario; è proposta salvo disposizione PM.
- `complexity`: complessità operativa per selezione dei job, distinta da priorità e classe A/B/C. A8 è HEAVY e A7/A9 LIGHT per atto PM D-014/D-015; nessuna riclassificazione automatica degli altri task.
- `authorization.scheduling`: intento di pianificazione PM (finestra, timezone, slot, riserva quota, revisione); non prova uno scheduler attivo né autorizza avvio immediato.
- `dependencies`: ID di altri task, senza cicli; non prova ordine/autorizzazione di esecuzione.
- `references`: percorsi relativi alla root Git; riferimenti conversazionali tramite DECISIONS.
- `blocking_decisions`: ID C ancora aperti; non implica che il task di discussione C sia approvato.
- `authorization`: null inizialmente; per RDY fonte PM, ambito e data. Non basta una roadmap.
- `assignment`: null inizialmente; per JOB agente, branch/worktree e run_id.
- `review`/`integration`: null inizialmente; REV richiede rapporto, DONE approvazione PM e commit integrato.
- `history`: eventi con data, attore, stato precedente/successivo e motivo/fonte.

## Acquisizione e concorrenza

Prima di RDY→JOB il coordinatore serializza assegnazioni su un checkout canonico, verifica
stato più recente e assenza di altro assegnatario e registra claim/branch/run. YAML non fornisce
un lock distribuito: nessun polling autonomo con acquisizioni concorrenti su copie divergenti.
Un agente senza coordinamento non acquisisce lavoro. Le dipendenze devono risultare DONE,
salvo diversa autorizzazione PM esplicita e registrata. Conflitti di scope si segnalano prima del lavoro.

Gli esecutori scrivono solo il proprio [rapporto](../runs/README.md) e il task assegnato;
non aggiornano contemporaneamente SESSION_HANDOFF o task altrui. Nessun orchestratore è
installato o avviato da questo protocollo. Nessun commit/push/deploy implicito.

## Revisione

Il revisore registra esiti nel rapporto, non approva il task al posto del PM. REV non certifica
produzione. Se emergono problemi in REV, chiedere al PM la disposizione, senza introdurre
transizioni agenti aggiuntive. Per BLOCCO elencare domanda, responsabile e lavoro impedito.

Validazione proposta per ogni modifica: parsing YAML, campi/tipi/enumerazioni, ID univoci,
dipendenze esistenti/acicliche, riferimenti validi e coerenza fra stato/autorizzazioni. La validazione
documentale non può autenticare l'identità del PM né sostituisce revisione Git e controllo umano.

## Esecuzioni future e prime priorità

L'obiettivo notturno è in [AUTONOMOUS_EXECUTION](../AUTONOMOUS_EXECUTION.md): 00:00–08:00,
fino a due job leggeri e uno pesante, 40% di quota settimanale riservata e revisione umana.
Non esistono scheduler o controllo quota automatico implementati. Nessuna partenza per il solo
arrivo della finestra, nessuna quota stimata assunta come reale, nessun nuovo permesso sui task.

Primi candidati da discutere col PM: A7 PostgreSQL DEV, A8 migrazioni, A9 progetto fake,
V1 contratti verticale, A10 supporto fake minimo e V2 integrazione. A7/A8/A9 sono RDY per D-015; gli altri restano TODO/BLK. Non eseguire la vecchia catena su atlas_dev.
V4 AWS TEST è differito e non condizione obbligatoria della verticale; A11 futuro scheduler
non deve assorbire lo scope della prima verticale.
