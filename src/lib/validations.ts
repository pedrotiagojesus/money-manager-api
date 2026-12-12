import { z } from 'zod';

export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_REGEX, 'Cor deve estar no formato #RRGGBB');
