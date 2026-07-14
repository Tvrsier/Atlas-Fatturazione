# Frontend — Download PDF/XML da `Invoices.tsx`

## Obiettivo

Aggiornare `Invoices.tsx` aggiungendo, per ogni fattura:

- un pulsante di download PDF;
- un pulsante di download XML.

Ogni pulsante esegue una GET autenticata passando `invoice_number`. Il frontend non deve generare o ricostruire i documenti.

## Contratto di interfaccia condiviso FE/BE

### Identificazione della fattura

Il frontend invia `invoice_number`.

Il backend identifica la fattura usando contemporaneamente:

- `invoice_number`;
- il cliente, tenant o azienda ricavato dal contesto autenticato.

La ricerca non deve essere globale sul solo numero fattura, perché clienti differenti possono avere lo stesso numero.

### Download PDF

```http
GET /api/v1/invoices/{invoice_number}/pdf
Authorization: Bearer <access_token>
Accept: application/pdf
```

Risposta positiva:

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="<invoice_number>.pdf"
```

Il body contiene il PDF binario.

### Download XML

```http
GET /api/v1/invoices/{invoice_number}/xml
Authorization: Bearer <access_token>
Accept: application/xml
```

Risposta positiva:

```http
HTTP/1.1 200 OK
Content-Type: application/xml
Content-Disposition: attachment; filename="<invoice_number>.xml"
```

Il body contiene l'XML binario.

### Codifica del numero fattura

Il frontend deve codificare il numero fattura con `encodeURIComponent`.

Esempio:

```text
2026/026 -> 2026%2F026
```

Se il routing o il reverse proxy non gestiscono correttamente slash codificati nei path parameter, FE e BE devono adottare insieme questa variante:

```http
GET /api/v1/invoices/download/pdf?invoice_number=2026%2F026
GET /api/v1/invoices/download/xml?invoice_number=2026%2F026
```

Non devono esistere due contratti differenti tra frontend e backend.

### Errori

Formato:

```json
{
  "detail": {
    "code": "INVOICE_NOT_FOUND",
    "message": "Invoice not found"
  }
}
```

| HTTP | Code | Significato |
|---:|---|---|
| 401 | `UNAUTHORIZED` | Sessione assente o non valida |
| 403 | `FORBIDDEN` | Accesso non consentito |
| 404 | `INVOICE_NOT_FOUND` | Fattura non trovata per il cliente autenticato |
| 409 | `INVOICE_NOT_READY` | Documento temporaneamente non disponibile |
| 422 | `INVALID_INVOICE_NUMBER` | Numero fattura non valido |
| 500 | `DOCUMENT_GENERATION_FAILED` | Generazione o lettura fallita |

### Regole funzionali

1. Il frontend invia `invoice_number`, non `invoice_id`.
2. Il backend verifica sempre proprietà e autorizzazione.
3. Se il file esiste, lo restituisce senza rigenerarlo.
4. Se il file manca, lo rigenera usando i dati persistiti nel database.
5. PDF e XML vengono salvati nella root della cartella fattura:
   - `/data/public/invoices/{invoice_id}/{nome_file}.pdf`
   - `/data/public/invoices/{invoice_id}/{nome_file}.xml`
6. Le sottocartelle `documents/` e `attachment/` restano riservate ai documenti correlati e agli allegati.
7. I nomi fisici devono essere sanitizzati contro path traversal e caratteri non validi.


## Verifica preliminare

Prima di aggiungere componenti:

- controllare se i pulsanti esistono già;
- se esistono, collegarli ai nuovi endpoint;
- evitare duplicazioni;
- mantenere componenti, icone e stile già usati nel progetto;
- verificare il nome reale del campo, previsto qui come `invoice_number`.

## Tipo fattura

```typescript
export interface Invoice {
  id: number;
  invoice_number: string;
  // campi già esistenti
}
```

Per il download non usare `id`.

## API client

Inserire le chiamate nel layer API esistente.

### Variante Fetch

```typescript
export type InvoiceDocumentType = "pdf" | "xml";

export async function downloadInvoiceDocument(
  invoiceNumber: string,
  documentType: InvoiceDocumentType,
): Promise<Response> {
  const encodedInvoiceNumber = encodeURIComponent(invoiceNumber);

  return authenticatedFetch(
    `/api/v1/invoices/${encodedInvoiceNumber}/${documentType}`,
    {
      method: "GET",
      headers: {
        Accept:
          documentType === "pdf"
            ? "application/pdf"
            : "application/xml",
      },
    },
  );
}
```

### Variante Axios

```typescript
export type InvoiceDocumentType = "pdf" | "xml";

export async function downloadInvoiceDocument(
  invoiceNumber: string,
  documentType: InvoiceDocumentType,
): Promise<AxiosResponse<Blob>> {
  const encodedInvoiceNumber = encodeURIComponent(invoiceNumber);

  return api.get(
    `/api/v1/invoices/${encodedInvoiceNumber}/${documentType}`,
    {
      responseType: "blob",
      headers: {
        Accept:
          documentType === "pdf"
            ? "application/pdf"
            : "application/xml",
      },
    },
  );
}
```

Usare il client autenticato già configurato per Cognito o per il sistema di autenticazione corrente.

## Helper per il download

### Lettura filename

```typescript
function extractFilename(
  contentDisposition: string | null,
  fallback: string,
): string {
  if (!contentDisposition) return fallback;

  const utf8Match = contentDisposition.match(
    /filename\*=UTF-8''([^;]+)/i,
  );

  if (utf8Match?.[1]) {
    return decodeURIComponent(
      utf8Match[1].replace(/["']/g, ""),
    );
  }

  const filenameMatch = contentDisposition.match(
    /filename="?([^"]+)"?/i,
  );

  return filenameMatch?.[1] ?? fallback;
}
```

### Sanitizzazione fallback

```typescript
function sanitizeDownloadFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "_");
}
```

### Salvataggio Fetch

```typescript
async function saveResponseAsFile(
  response: Response,
  fallbackFilename: string,
): Promise<void> {
  if (!response.ok) {
    let message = "Impossibile scaricare il documento.";

    try {
      const body = await response.json();
      message =
        body?.detail?.message ??
        body?.detail ??
        message;
    } catch {
      // La risposta potrebbe non essere JSON.
    }

    throw new Error(message);
  }

  const blob = await response.blob();

  const filename = extractFilename(
    response.headers.get("Content-Disposition"),
    fallbackFilename,
  );

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  try {
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  }
}
```

Con Axios usare `response.data` come Blob e leggere:

```typescript
response.headers["content-disposition"]
```

## Stato download in `Invoices.tsx`

Lo stato deve distinguere fattura e formato.

```typescript
type InvoiceDocumentType = "pdf" | "xml";

const [downloading, setDownloading] = useState<
  Record<string, boolean>
>({});

function getDownloadKey(
  invoiceNumber: string,
  documentType: InvoiceDocumentType,
): string {
  return `${invoiceNumber}:${documentType}`;
}
```

Handler:

```typescript
async function handleDownload(
  invoiceNumber: string,
  documentType: InvoiceDocumentType,
): Promise<void> {
  const key = getDownloadKey(
    invoiceNumber,
    documentType,
  );

  setDownloading((current) => ({
    ...current,
    [key]: true,
  }));

  try {
    const response = await downloadInvoiceDocument(
      invoiceNumber,
      documentType,
    );

    const safeNumber =
      sanitizeDownloadFilename(invoiceNumber);

    await saveResponseAsFile(
      response,
      `${safeNumber}.${documentType}`,
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Impossibile scaricare il documento.";

    showErrorToast(message);
  } finally {
    setDownloading((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
}
```

Sostituire `showErrorToast` con il sistema notifiche già presente.

## Pulsanti per ogni fattura

Esempio:

```tsx
const pdfKey = getDownloadKey(
  invoice.invoice_number,
  "pdf",
);

const xmlKey = getDownloadKey(
  invoice.invoice_number,
  "xml",
);

<div className="invoice-actions">
  <Button
    type="button"
    variant="secondary"
    disabled={Boolean(downloading[pdfKey])}
    aria-label={
      `Scarica PDF fattura ${invoice.invoice_number}`
    }
    onClick={() =>
      handleDownload(
        invoice.invoice_number,
        "pdf",
      )
    }
  >
    {downloading[pdfKey]
      ? "Download..."
      : "PDF"}
  </Button>

  <Button
    type="button"
    variant="secondary"
    disabled={Boolean(downloading[xmlKey])}
    aria-label={
      `Scarica XML fattura ${invoice.invoice_number}`
    }
    onClick={() =>
      handleDownload(
        invoice.invoice_number,
        "xml",
      )
    }
  >
    {downloading[xmlKey]
      ? "Download..."
      : "XML"}
  </Button>
</div>
```

Se si usano pulsanti solo icona:

- aggiungere `aria-label`;
- aggiungere tooltip;
- mantenere distinguibili PDF e XML;
- usare icone già presenti nel design system.

## Comportamento UI

Durante il download:

- disabilitare soltanto il pulsante attivo;
- impedire doppi click sullo stesso formato;
- lasciare disponibile l'altro formato;
- consentire download su righe diverse;
- mostrare spinner o testo di caricamento;
- non ricaricare la pagina;
- non rimuovere la fattura dalla lista.

Il backend può impiegare più tempo quando deve rigenerare un file mancante. Il pulsante deve quindi mantenere uno stato visibile fino alla conclusione.

## Errori Blob con Axios

Con `responseType: "blob"` anche il JSON di errore può arrivare come Blob.

```typescript
async function parseBlobError(
  error: unknown,
): Promise<string> {
  if (!axios.isAxiosError(error)) {
    return "Impossibile scaricare il documento.";
  }

  const data = error.response?.data;

  if (data instanceof Blob) {
    try {
      const text = await data.text();
      const parsed = JSON.parse(text);

      return (
        parsed?.detail?.message ??
        parsed?.detail ??
        "Impossibile scaricare il documento."
      );
    } catch {
      return "Impossibile scaricare il documento.";
    }
  }

  return (
    data?.detail?.message ??
    data?.detail ??
    "Impossibile scaricare il documento."
  );
}
```

## Messaggi UI suggeriti

| HTTP | Messaggio |
|---:|---|
| 401 | Sessione scaduta. Effettua nuovamente l'accesso. |
| 403 | Non hai i permessi per scaricare questa fattura. |
| 404 | Fattura non trovata. |
| 409 | Documento in preparazione. Riprova tra poco. |
| 422 | Numero fattura non valido. |
| 500 | Generazione del documento non riuscita. |

Quando disponibile, usare `detail.message` del backend.

## Numeri fattura con slash

Verificare con un valore reale, per esempio:

```text
2026/026
```

La chiamata produce:

```text
/api/v1/invoices/2026%2F026/pdf
```

Se il proxy o FastAPI non instradano correttamente lo slash codificato, adottare insieme al backend:

```typescript
const params = new URLSearchParams({
  invoice_number: invoiceNumber,
});

const url =
  `/api/v1/invoices/download/${documentType}` +
  `?${params.toString()}`;
```

Non implementare fallback automatici tra endpoint diversi.

## Nessuna generazione frontend

Il frontend non deve:

- creare l'XML;
- renderizzare il PDF;
- usare i dati visibili nella tabella come fonte documentale;
- controllare il filesystem;
- conoscere il path `/data/public/invoices`;
- usare `invoice_id` per scaricare;
- conservare object URL dopo il download.

## Test frontend

### Unit test

- codifica di `invoice_number`;
- endpoint PDF;
- endpoint XML;
- header `Accept`;
- risposta trattata come Blob;
- filename da `Content-Disposition`;
- fallback sanitizzato;
- revoca object URL;
- errore JSON;
- errore Blob Axios.

### Test componente

- ogni riga mostra PDF e XML;
- click PDF invia una GET;
- click XML invia una GET distinta;
- viene passato `invoice.invoice_number`;
- si disabilita solo il pulsante attivo;
- due righe possono scaricare contemporaneamente;
- un errore mostra il toast;
- un successo avvia il download;
- nessun reload pagina.

### E2E

- download PDF presente;
- download XML presente;
- rigenerazione backend di file assente;
- numero fattura contenente `/`;
- fattura non trovata;
- sessione scaduta;
- verifica nome ed estensione file.

## Criteri di accettazione

- [ ] Ogni fattura ha pulsante PDF e XML.
- [ ] I pulsanti usano `invoice_number`.
- [ ] Esistono due GET distinte.
- [ ] Il numero è codificato correttamente.
- [ ] Viene usato il client autenticato.
- [ ] La risposta viene gestita come Blob.
- [ ] Il filename viene letto da `Content-Disposition`.
- [ ] Esiste stato di caricamento per fattura e formato.
- [ ] Gli errori sono mostrati nel sistema notifiche.
- [ ] Non viene generato alcun documento lato frontend.
