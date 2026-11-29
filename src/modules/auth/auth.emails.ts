export function verificationEmail(name: string, link: string) {
  return {
    subject: 'Confirma o teu email no Money Manager',
    text: [
      `Olá ${name},`,
      '',
      'Para confirmares o teu email, abre este link (válido durante 24 horas):',
      link,
      '',
      'Se não criaste esta conta, podes ignorar este email.',
    ].join('\n'),
  };
}

export function passwordResetEmail(name: string, link: string) {
  return {
    subject: 'Reposição de password',
    text: [
      `Olá ${name},`,
      '',
      'Recebemos um pedido para repor a password da tua conta.',
      `Abre o seguinte link para definir uma nova password (válido por 1 hora):`,
      link,
      '',
      'Se não fizeste este pedido, podes ignorar este email.',
    ].join('\n'),
  };
}
