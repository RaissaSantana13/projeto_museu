import 'server-only';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { SESSION_COOKIE, SESSION_PATH, sessionRequestConfig } from './auth-session';
import { http } from './http';

const accountProfileSchema = z.object({
  fullName: z.string(),
  phone: z.string().nullable(),
  cpf: z.string().nullable(),
  bookings: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      location: z.string(),
      startsAt: z.iso.datetime(),
      endsAt: z.iso.datetime(),
      status: z.string(),
    }),
  ),
});

export type AccountBooking = z.infer<typeof accountProfileSchema>['bookings'][number];

export async function getAccountProfile() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const url = process.env.API_AUTH_ME_URL
      ? `${process.env.API_AUTH_ME_URL.replace(/\/$/, '')}/profile`
      : `${SESSION_PATH}/me/profile`;
    const { data } = await http.get(url, sessionRequestConfig(token));
    const profile = accountProfileSchema.safeParse(data);
    return profile.success ? profile.data : null;
  } catch {
    return null;
  }
}
