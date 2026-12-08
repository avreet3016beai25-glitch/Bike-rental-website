export function findBookingConflict(bookings, candidate) {
  if (!Array.isArray(bookings)) return null;
  if (!candidate.pickup || !candidate.dropoff || candidate.dropoff <= candidate.pickup) {
    return null;
  }

  return bookings.find(booking =>
    booking.bikeId === candidate.bikeId &&
    booking.city === candidate.city &&
    booking.status !== 'Cancelled' &&
    candidate.pickup < booking.dropoff &&
    candidate.dropoff > booking.pickup
  ) || null;
}
