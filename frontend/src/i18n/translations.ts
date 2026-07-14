export type Lang = "it" | "en";

import it from "./translations/it";
import en from "./translations/en";

const translations: Record<Lang, Record<string, string>> = {
  it,
  en,
};

export default translations;
