import { z } from 'zod';

const optionalText = (max = 300) =>
  z.string().trim().max(max).optional().or(z.literal(''));

export const updateSettingsSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  tagline: optionalText(200),
  logoUrl: optionalText(500),
  phone: optionalText(30),
  email: z.string().trim().toLowerCase().email('Enter a valid email').optional().or(z.literal('')),
  whatsapp: optionalText(30),
  address: optionalText(300),
  openingHours: optionalText(300),
  facebook: optionalText(300),
  instagram: optionalText(300),
  twitter: optionalText(300),
});
