// src/i18n/index.ts
import { ptPT, type TranslationDictionary, type TranslationKey } from './pt-PT.js';

const dictionaries: Record<string, TranslationDictionary> = {
  'pt-PT': ptPT,
  pt: ptPT,
};

export function t(
  locale: string | null | undefined,
  key: TranslationKey,
  vars: Record<string, string | number> = {},
): string {
  const dict = (locale ? dictionaries[locale] : undefined) ?? ptPT;
  const template = dict[key];

  return template.replace(/\{\{(\w+)\}\}/g, (_, varName: string) => {
    const value = vars[varName];
    return value !== undefined ? String(value) : `{{${varName}}}`;
  });
}

export { ptPT, type TranslationDictionary, type TranslationKey };
