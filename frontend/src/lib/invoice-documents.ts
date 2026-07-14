export const DEFAULT_DOWNLOAD_ERROR = "Impossibile scaricare il documento.";

export function extractDownloadFilename(
  contentDisposition: string | null,
  fallback: string
): string {
  if (!contentDisposition) return fallback;

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, ""));
    } catch {
      return fallback;
    }
  }

  const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  return filenameMatch?.[1]?.trim() || fallback;
}

export function sanitizeDownloadFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "_");
}

async function extractDownloadError(response: Response): Promise<string> {
  try {
    const body = await response.json() as {
      detail?: string | { message?: string };
      message?: string;
    };
    if (typeof body.detail === "object" && body.detail?.message) return body.detail.message;
    if (typeof body.detail === "string") return body.detail;
    if (body.message) return body.message;
  } catch {
    // The backend may return a non-JSON error response.
  }

  const messages: Partial<Record<number, string>> = {
    401: "Sessione scaduta. Effettua nuovamente l'accesso.",
    403: "Non hai i permessi per scaricare questa fattura.",
    404: "Fattura non trovata.",
    409: "Documento in preparazione. Riprova tra poco.",
    422: "Numero fattura non valido.",
    500: "Generazione del documento non riuscita.",
  };
  return messages[response.status] ?? DEFAULT_DOWNLOAD_ERROR;
}

export async function saveResponseAsFile(
  response: Response,
  fallbackFilename: string
): Promise<void> {
  if (!response.ok) throw new Error(await extractDownloadError(response));

  const blob = await response.blob();
  const filename = extractDownloadFilename(
    response.headers.get("Content-Disposition"),
    fallbackFilename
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
