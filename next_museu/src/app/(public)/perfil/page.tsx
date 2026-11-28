import { ProfilePhotoForm } from '@/components/forms/usuario/profile-photo-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getAccountProfile, type AccountBooking } from '@/lib/account-profile';
import { getCurrentUser } from '@/lib/auth-server';
import { getI18nData } from '@/lib/get-dictionary';
import { getBookingStatus, groupProfileBookings } from '@/lib/profile-bookings';
import { isAdmin } from '@/lib/roles';
import type { DictionaryType } from '@/type/type';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function PerfilPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const admin = isAdmin(user.roles);
  const [profile, { dict, locale }] = await Promise.all([
    getAccountProfile(),
    getI18nData(),
  ]);
  const labels = dict.accountProfile;
  const photo = dict.profilePhoto;
  const groups = profile && groupProfileBookings(profile.bookings, Date.now());
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  });

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <Button variant="outline" asChild>
          <Link href={admin ? '/dashboard' : '/'}>
            {admin ? photo.backToDashboard : photo.backToMuseum}
          </Link>
        </Button>
        <header>
          <h1 className="font-serif text-3xl font-semibold">{photo.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{user.username}</p>
        </header>

        {!profile && (
          <p role="alert" className="rounded-md border border-border bg-card p-4 text-sm">
            {labels.unavailable}
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {profile && (
            <Card>
              <CardHeader>
                <h2 className="font-serif text-xl font-semibold">{labels.personalData}</h2>
              </CardHeader>
              <CardContent>
                <dl className="divide-y divide-border text-sm">
                  {[
                    { label: labels.name, value: profile.fullName },
                    { label: labels.phone, value: profile.phone },
                    { label: labels.cpf, value: profile.cpf },
                  ].map(({ label, value }) => (
                    <div className="grid gap-1 py-3 sm:grid-cols-2" key={label}>
                      <dt className="font-medium">{label}</dt>
                      <dd className="break-words text-muted-foreground">
                        {value?.trim() || labels.missing}
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardContent>
              <ProfilePhotoForm />
            </CardContent>
          </Card>
        </div>

        {groups && (
          <Card>
            <CardHeader>
              <h2 className="font-serif text-xl font-semibold">{labels.bookings}</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <BookingList
                title={labels.active}
                empty={labels.noActive}
                bookings={groups.active}
                labels={labels}
                dateFormat={dateFormat}
              />
              <BookingList
                title={labels.past}
                empty={labels.noPast}
                bookings={groups.past}
                labels={labels}
                dateFormat={dateFormat}
              />
              {groups.cancelled.length > 0 && (
                <BookingList
                  title={labels.cancelled}
                  bookings={groups.cancelled}
                  labels={labels}
                  dateFormat={dateFormat}
                />
              )}
              <Button asChild variant="outline">
                <Link href="/programacao">{labels.viewSchedule}</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}

function BookingList({
  title,
  empty,
  bookings,
  labels,
  dateFormat,
}: {
  title: string;
  empty?: string;
  bookings: AccountBooking[];
  labels: DictionaryType['accountProfile'];
  dateFormat: Intl.DateTimeFormat;
}) {
  return (
    <section className="space-y-2">
      <h3 className="font-semibold">{title}</h3>
      {bookings.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border">
          {bookings.map((booking) => {
            const status = getBookingStatus(booking.status);
            const start = new Date(booking.startsAt);
            const end = new Date(booking.endsAt);
            return (
              <li key={booking.id} className="flex flex-wrap items-start justify-between gap-2 p-3">
                <div>
                  <p className="font-medium">{booking.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {end > start ? dateFormat.formatRange(start, end) : dateFormat.format(start)}
                    {booking.location && ` · ${booking.location}`}
                  </p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                  {labels[status]}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
