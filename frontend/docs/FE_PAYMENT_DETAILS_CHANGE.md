# Change request FE — Dati di pagamento emittente

## Obiettivo

Aggiungere alla registrazione e a `InvoiceEditor` la gestione dei dati aggiuntivi necessari per alcuni metodi di pagamento FatturaPA.

I dati appartengono all'utente o all'azienda emittente. Non devono essere letti dal cliente selezionato nella fattura.


## Contratto condiviso FE/BE

> Terminologia vincolante: i dati di pagamento appartengono all'**utente/azienda emittente**, non al cliente destinatario della fattura.

### Nomi API (camelCase)

```ts
type PaymentDetails = {
  beneficiary?: string | null;
  financialInstitution?: string | null;
  iban?: string | null;
  abi?: string | null;
  cab?: string | null;
  bic?: string | null;
  paymentCode?: string | null;
  postalOfficeCode?: string | null;
};
```

### Nomi database/backend (snake_case)

| API | Backend/DB | FatturaPA |
|---|---|---|
| `beneficiary` | `beneficiary` | `Beneficiario` |
| `financialInstitution` | `financial_institution` | `IstitutoFinanziario` |
| `iban` | `iban` | `IBAN` |
| `abi` | `abi` | `ABI` |
| `cab` | `cab` | `CAB` |
| `bic` | `bic` | `BIC` |
| `paymentCode` | `payment_code` | `CodicePagamento` |
| `postalOfficeCode` | `postal_office_code` | `CodUfficioPostale` |

Non introdurre sinonimi come `bankName`, `swift`, `holderName`, `paymentReference` o `iuv` nel contratto pubblico. Eventuali etichette UI possono essere più descrittive, ma la proprietà trasmessa deve restare quella indicata sopra.

### Matrice dei campi mostrati

| Metodo | Campi mostrati | Campi obbligatori nell'app |
|---|---|---|
| `MP05` Bonifico | beneficiary, financialInstitution, iban, abi, cab, bic, paymentCode | beneficiary, iban |
| `MP11` Ri.Ba. | financialInstitution, abi, cab, paymentCode | paymentCode |
| `MP12` MAV | financialInstitution, paymentCode | paymentCode |
| `MP18` Bollettino c/c postale | postalOfficeCode, paymentCode | paymentCode |
| `MP19` SDD FAST | beneficiary, iban, bic, paymentCode | iban, paymentCode |
| `MP20` SDD B2B | beneficiary, iban, bic, paymentCode | iban, paymentCode |
| `MP23` PagoPA | paymentCode | paymentCode |
| Tutti gli altri | nessun campo aggiuntivo nell'MVP | nessuno |

`paymentCode` rappresenta il riferimento/codice necessario allo specifico pagamento. Per PagoPA la UI può etichettarlo come “IUV / codice avviso”, mantenendo però `paymentCode` nel payload.


## 1. Registrazione

Aggiungere una sezione comprimibile denominata, ad esempio:

```text
Dati di pagamento (opzionali)
```

La sezione deve essere chiusa di default e non deve bloccare la registrazione.

All'interno:

1. mostrare un selettore `paymentMethod`;
2. mostrare dinamicamente solo i campi previsti dalla matrice condivisa;
3. permettere di configurare più di un metodo di pagamento;
4. impedire due configurazioni con lo stesso `paymentMethod`;
5. non rendere obbligatori i dati di pagamento durante la registrazione;
6. normalizzare i valori vuoti a `null`, evitando stringhe vuote nel payload.

Payload di esempio:

```json
{
  "email": "azienda@example.com",
  "companyName": "Azienda SRL",
  "paymentProfiles": [
    {
      "paymentMethod": "MP05",
      "beneficiary": "Azienda SRL",
      "financialInstitution": "Banca Esempio",
      "iban": "IT60X0542811101000000123456",
      "abi": "05428",
      "cab": "11101",
      "bic": "BEITITMMXXX",
      "paymentCode": null,
      "postalOfficeCode": null
    }
  ]
}
```

## 2. Contratto auth

Estendere il modello TypeScript di `/auth/me` con:

```ts
type AuthMeResponse = {
  name: string | null;
  surname: string | null;
  email: string;
  companyName: string | null;
  partitaIva: string | null;
  codiceFiscale: string | null;
  phone: string | null;
  paymentProfiles: UserPaymentProfile[];
};

type UserPaymentProfile = PaymentDetails & {
  paymentMethod: PaymentMethod;
};
```

`paymentProfiles` deve avere sempre un array come valore. In assenza di configurazioni deve essere `[]`, non `null`.

## 3. InvoiceEditor

Quando cambia `paymentMethod`:

1. cercare in `auth.me.paymentProfiles` il profilo con lo stesso codice;
2. se presente, precompilare `paymentDetails`;
3. se assente, inizializzare i campi previsti con valori vuoti;
4. mostrare esclusivamente i campi previsti per quel metodo;
5. applicare la validazione obbligatoria definita nella matrice;
6. non riutilizzare dati appartenenti a un metodo diverso;
7. se l'utente modifica un campo nella fattura, non aggiornare automaticamente il profilo account.

Il prefill deve avvenire solo quando:

- il metodo viene selezionato per la prima volta; oppure
- il metodo viene cambiato.

Non sovrascrivere modifiche già effettuate manualmente durante l'editing.

### Estensione payload fattura

```ts
type InvoiceCreateRequest = {
  // campi esistenti
  paymentMethod: PaymentMethod;
  paymentDetails?: PaymentDetails | null;
};
```

Esempio:

```json
{
  "paymentMethod": "MP05",
  "paymentDetails": {
    "beneficiary": "Azienda SRL",
    "financialInstitution": "Banca Esempio",
    "iban": "IT60X0542811101000000123456",
    "abi": "05428",
    "cab": "11101",
    "bic": "BEITITMMXXX",
    "paymentCode": null,
    "postalOfficeCode": null
  }
}
```

Per metodi senza campi aggiuntivi inviare:

```json
"paymentDetails": null
```

## 4. Validazione FE

- IBAN: trim, uppercase e rimozione degli spazi interni prima dell'invio.
- BIC: trim e uppercase.
- ABI: solo cifre, massimo 5 caratteri.
- CAB: solo cifre, massimo 5 caratteri.
- Campi testuali: trim.
- La validazione FE migliora la UX, ma il backend resta autoritativo.
- Se un metodo richiede dati mancanti, bloccare il submit e mostrare l'errore sotto il campo.

## 5. Editing di una fattura esistente

In modifica:

1. usare prima i dati già salvati nella fattura;
2. non sostituirli automaticamente con il profilo corrente dell'utente;
3. usare il profilo account solo quando la fattura non possiede ancora `paymentDetails`.

Questo evita che una modifica futura del profilo cambi implicitamente fatture già create.

## 6. Test FE richiesti

- registrazione completabile senza dati di pagamento;
- aggiunta e rimozione di un profilo;
- impossibilità di duplicare lo stesso metodo;
- prefill MP05 da `/auth/me`;
- MP05 senza profilo: campi vuoti e blocco submit finché beneficiary e iban non sono compilati;
- cambio MP05 → MP01: nascondere i campi e inviare `paymentDetails: null`;
- editing: preservare i dati già salvati nella fattura;
- PagoPA: label “IUV / codice avviso”, proprietà inviata `paymentCode`.
