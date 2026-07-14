import { describe, expect, it } from "vitest";
import { clientDisplayLabel, filterClientSuggestions, normalizeClientSuggestion, normalizeClientSuggestions } from "@/lib/client-autocomplete";

describe("client autocomplete helpers", () => {
  it("normalizza una persona fisica con alias backend", () => {
    const [suggestion] = normalizeClientSuggestions({
      data: [
        {
          id: 1,
          clientType: "private",
          name: "Mario",
          surname: "Rossi",
          taxCode: "RSSMRA80A01H501U",
          address: "Via Roma 1",
          city: "Roma",
          postalCode: "00100",
          province: "RM",
          country: "IT",
        },
      ],
    });

    expect(suggestion).toMatchObject({
      id: "1",
      clientType: "private",
      firstName: "Mario",
      lastName: "Rossi",
      taxCode: "RSSMRA80A01H501U",
      address: "Via Roma 1",
      city: "Roma",
      postalCode: "00100",
      province: "RM",
      country: "IT",
    });
    expect(suggestion?.label).toContain("Mario Rossi");
  });

  it("normalizza un'azienda da wrapper results con P.IVA alias", () => {
    const [suggestion] = normalizeClientSuggestions({
      results: [
        {
          clientType: "company",
          businessName: "Atlas S.r.l.",
          partitaIva: "12345678901",
          codiceFiscale: "12345678901",
          pec: "info@pec.it",
          recipientCode: "ABC1234",
        },
      ],
    });

    expect(suggestion).toMatchObject({
      clientType: "company",
      companyName: "Atlas S.r.l.",
      vatNumber: "12345678901",
      taxCode: "12345678901",
      pec: "info@pec.it",
      recipientCode: "ABC1234",
    });
    expect(suggestion?.label).toContain("Atlas S.r.l.");
    expect(suggestion?.label).toContain("12345678901");
  });

  it("tratta come singola suggestion anche un oggetto client diretto", () => {
    const suggestions = normalizeClientSuggestions({
      clientType: "private",
      firstName: "Luca",
      lastName: "Bianchi",
      taxCode: "BNCLCU80A01H501Z",
    });

    expect(suggestions).toHaveLength(1);
    expect(suggestions[0].label).toBe(clientDisplayLabel(suggestions[0]));
  });

  it("scarta payload senza campi client riconoscibili", () => {
    expect(normalizeClientSuggestions({ foo: "bar" })).toEqual([]);
    expect(normalizeClientSuggestion({})).toBeNull();
  });

  it("filtra in locale anche per P.IVA e codice fiscale", () => {
    const clients = normalizeClientSuggestions({
      data: [
        {
          clientType: "company",
          companyName: "Atlas S.r.l.",
          vatNumber: "12345678901",
          taxCode: "12345678901",
        },
        {
          clientType: "private",
          firstName: "Mario",
          lastName: "Rossi",
          taxCode: "RSSMRA80A01H501U",
        },
      ],
    });

    expect(filterClientSuggestions(clients, "12345678901")).toHaveLength(1);
    expect(filterClientSuggestions(clients, "RSSMRA80A01H501U")).toHaveLength(1);
    expect(filterClientSuggestions(clients, "rossi")).toHaveLength(1);
  });
});

