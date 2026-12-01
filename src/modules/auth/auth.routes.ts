import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { Mailer } from '../../lib/mailer.js';
import {
  loginBodySchema,
  registerBodySchema,
  type UserResponse,
  verifyEmailSchema,
  forgotPasswordBodySchema,
  resetPasswordBodySchema,
} from './auth.schemas.js';
import {
  login,
  register,
  verifyEmail,
  REFRESH_TOKEN_TTL_MS,
  refresh,
  logout,
  requestPasswordReset,
  resetPassword,
} from './auth.service.js';
import { ACCESS_TOKEN_TTL_SECONDS } from '../../lib/jwt.js';
import { createLoginRateLimiters } from '../../middleware/rateLimiters.js';

interface AuthOptions {
  mailer: Mailer;
  loginRateLimit?: number;
}

export function authRouter({ mailer, loginRateLimit }: AuthOptions): Router {
  const router = Router();
  const loginLimiters: RequestHandler[] = createLoginRateLimiters(loginRateLimit);

  router.post('/auth/register', async (req, res) => {
    const body = registerBodySchema.parse(req.body);
    const user = await register(body, mailer);

    const response: UserResponse = { id: user.id, email: user.email, name: user.name };
    res.status(201).json(response);
  });

  router.post('/auth/verify-email', async (req, res) => {
    const body = verifyEmailSchema.parse(req.body);
    await verifyEmail(body);

    res.sendStatus(204);
  });

  router.post('/auth/login', ...loginLimiters, async (req, res) => {
    const body = loginBodySchema.parse(req.body);
    const { accessToken, refreshToken } = await login(body, req.get('user-agent') ?? '');
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/api/v1/auth',
      maxAge: REFRESH_TOKEN_TTL_MS,
    });

    res.json({ accessToken, tokenType: 'Bearer', expiresIn: ACCESS_TOKEN_TTL_SECONDS }).send(200);
  });

  router.post('/auth/refresh', async (req, res) => {
    const cookies = req.cookies as Record<string, string | undefined>;
    const tokenCookie = cookies.refresh_token;
    const { accessToken, refreshToken } = await refresh(tokenCookie, req.get('user-agent') ?? '');
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/api/v1/auth',
      maxAge: REFRESH_TOKEN_TTL_MS,
    });

    res.json({ accessToken, tokenType: 'Bearer', expiresIn: ACCESS_TOKEN_TTL_SECONDS }).send(200);
  });

  router.post('/auth/logout', async (req, res) => {
    const cookies = req.cookies as Record<string, string | undefined>;
    const tokenCookie = cookies.refresh_token;
    await logout(tokenCookie);
    res.clearCookie('refresh_token', { path: '/api/v1/auth' });
    res.sendStatus(204);
  });

  router.post('/auth/forgot-password', (req, res) => {
    const parsed = forgotPasswordBodySchema.parse(req.body);

    void requestPasswordReset(parsed.email, mailer);

    res.status(202).json({
      message:
        'Se o email existir na nossa base de dados, receberás um link para repor a password.',
    });
  });

  router.post('/auth/reset-password', async (req, res) => {
    const parsed = resetPasswordBodySchema.parse(req.body);
    await resetPassword(parsed.token, parsed.password);
    res.status(204).send();
  });

  return router;
}
