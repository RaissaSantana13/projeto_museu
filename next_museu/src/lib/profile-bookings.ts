import type { AccountBooking } from './account-profile';

export function getBookingStatus(status: string) {
  switch (status.trim().toLowerCase()) {
    case 'cancelled':
    case 'canceled':
    case 'cancelado':
    case 'cancelada':
      return 'cancelled';
    case 'confirmed':
    case 'confirmado':
    case 'confirmada':
      return 'confirmed';
    case 'pending':
    case 'pendente':
      return 'pending';
    default:
      return 'otherStatus';
  }
}

export function groupProfileBookings(bookings: AccountBooking[], now: number) {
  const active: AccountBooking[] = [];
  const past: AccountBooking[] = [];
  const cancelled: AccountBooking[] = [];

  for (const booking of bookings) {
    if (getBookingStatus(booking.status) === 'cancelled') {
      cancelled.push(booking);
    } else if (Date.parse(booking.endsAt) <= now) {
      past.push(booking);
    } else {
      active.push(booking);
    }
  }

  return {
    active,
    past: past.sort((a, b) => Date.parse(b.endsAt) - Date.parse(a.endsAt)),
    cancelled: cancelled.reverse(),
  };
}
