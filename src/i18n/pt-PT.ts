export const ptPT = {
  'emails.verifyEmail.subject': 'Confirma o teu email',
  'emails.verifyEmail.text': [
    'Olá {{name}},',
    '',
    'Para ativares a tua conta, abre o seguinte link:',
    '{{verifyUrl}}',
    '',
    'Se não criaste esta conta, podes ignorar este email.',
  ].join('\n'),

  'emails.passwordReset.subject': 'Reposição de password',
  'emails.passwordReset.text': [
    'Olá {{name}},',
    '',
    'Recebemos um pedido para repor a password da tua conta.',
    'Abre o seguinte link para definir uma nova password (válido por 1 hora):',
    '{{resetUrl}}',
    '',
    'Se não fizeste este pedido, podes ignorar este email.',
  ].join('\n'),
} as const;

export type TranslationKey = keyof typeof ptPT;
export type TranslationDictionary = Record<TranslationKey, string>;
