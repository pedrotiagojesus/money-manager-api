import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  API_DOCS_ENABLED: z.stringbool().optional(),
  APP_URL: z.url().default('http://localhost:5173'),
  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  MAIL_FROM: z.string().default('Money Manager <no-reply@money-manager.local>'),
  JWT_ACCESS_SECRET: z.string().min(32),
  TRUST_PROXY: z
    .string()
    .optional()
    .transform((val) => val === 'true' || val === '1'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const message = 'Variáveis de ambiente inválidas:\n' + z.prettifyError(result.error);
  console.error(message);

  if (process.env.NODE_ENV === 'test') {
    throw new Error(message);
  }
  process.exit(1);
}

export const env = result.data;
export type Env = z.infer<typeof envSchema>;
