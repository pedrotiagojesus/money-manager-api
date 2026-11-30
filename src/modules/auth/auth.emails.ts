import { t } from '../../i18n/index.js';

export function verificationEmail(name: string, link: string, locale: string) {
  return {
    subject: t(locale, 'emails.verifyEmail.subject'),
    text: t(locale, 'emails.verifyEmail.text', {
      name: name,
      verifyUrl: link,
    }),
  };
}

export function passwordResetEmail(name: string, link: string, locale: string) {
  return {
    subject: t(locale, 'emails.passwordReset.subject'),
    text: t(locale, 'emails.passwordReset.text', {
      name: name,
      resetUrl: link,
    }),
  };
}
