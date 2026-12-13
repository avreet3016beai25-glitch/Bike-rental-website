import { useMemo, useState } from 'react';
import { CITIES_DATA, DEALS_DATA } from '../data/rydoData';
import { calculateRentalDuration, getLocalDateString } from '../utils/dateUtils';
import { findBookingConflict } from '../utils/bookingUtils';
import { useRydo } from '../context/RydoContext';

export default function useBikeBooking({ bike, initialCity, initialDates }) {
  const { user, kyc, bookings, addBooking, showToast } = useRydo();
  const availableCities = useMemo(
    () => CITIES_DATA.filter(city => bike.cities.includes(city.id)),
    [bike.cities]
  );
  const [city, setCity] = useState(() => (
    availableCities.some(option => option.id === initialCity)
      ? initialCity
      : availableCities[0]?.id || ''
  ));
  const [pickup, setPickup] = useState(
    initialDates ? initialDates.pickup : getLocalDateString(new Date())
  );
  const [pickupTime, setPickupTime] = useState(initialDates?.pickupTime || '09:00');
  const [dropoff, setDropoff] = useState(
    initialDates
      ? initialDates.dropoff
      : getLocalDateString(new Date(Date.now() + 86400000))
  );
  const [dropoffTime, setDropoffTime] = useState(initialDates?.dropoffTime || '18:00');
  const [addons, setAddons] = useState({
    helmet: true,
    insurance: true,
    jacket: false,
    gloves: false
  });
  const [coupon, setCoupon] = useState('');
  const [appliedDeal, setAppliedDeal] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const duration = useMemo(
    () => calculateRentalDuration(pickup, pickupTime, dropoff, dropoffTime),
    [pickup, pickupTime, dropoff, dropoffTime]
  );
  const days = duration.billableDays;

  const bookingConflict = useMemo(
    () => findBookingConflict(bookings, { bikeId: bike.id, city, pickup, dropoff }),
    [bookings, bike.id, city, pickup, dropoff]
  );

  const baseCost = bike.price * days;
  const addonsTotal =
    (addons.insurance ? 149 * days : 0) +
    (addons.jacket ? 99 * days : 0) +
    (addons.gloves ? 49 * days : 0);

  const discountAmount = useMemo(() => {
    if (!appliedDeal) return 0;
    if (appliedDeal.discountPercent) {
      return Math.round((baseCost * appliedDeal.discountPercent) / 100);
    }
    if (appliedDeal.fixedDiscount) {
      return Math.min(appliedDeal.fixedDiscount, baseCost);
    }
    return 0;
  }, [appliedDeal, baseCost]);

  const taxableSubtotal = Math.max(0, baseCost + addonsTotal - discountAmount);
  const gstAmount = Math.round(taxableSubtotal * 0.18);
  const securityDeposit = kyc?.verified ? 0 : 1500;
  const grandTotal = taxableSubtotal + gstAmount;

  function handleApplyCoupon(e) {
    if (e) e.preventDefault();
    setCouponError('');
    const clean = coupon.trim().toUpperCase();
    if (!clean) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    const found = DEALS_DATA.find(deal => deal.code === clean);
    if (!found) {
      setCouponError('Invalid coupon code. Try WEEKEND20, ZERODEP, or FIRSTRIDE.');
      return;
    }
    if (found.minDays && days < found.minDays) {
      setCouponError(`This coupon requires a minimum rental of ${found.minDays} days.`);
      return;
    }

    setAppliedDeal(found);
    showToast(`Coupon ${clean} applied successfully!`);
  }

  function handleConfirmBooking(e) {
    e.preventDefault();
    if (!availableCities.some(option => option.id === city)) {
      showToast('This bike is not available in the selected pickup city.', 'error');
      return;
    }
    if (!duration.isValid || !pickup || !dropoff) {
      showToast('Drop-off date and time must be after pickup.', 'error');
      return;
    }
    if (pickup < getLocalDateString(new Date())) {
      showToast('Pickup date cannot be in the past.', 'error');
      return;
    }
    if (bookingConflict) {
      showToast('This bike is already booked for some of those dates. Choose another date range.', 'error');
      return;
    }

    const bookingRecord = {
      id: `RYDO-${Math.floor(100000 + Math.random() * 900000)}`,
      bikeId: bike.id,
      bikeName: bike.name,
      bikeImage: bike.image,
      pricePerDay: bike.price,
      city,
      pickup,
      pickupTime,
      dropoff,
      dropoffTime,
      days,
      addons,
      rentalCharges: baseCost,
      addonsTotal,
      gstAmount,
      securityDeposit,
      discount: discountAmount,
      coupon: appliedDeal ? appliedDeal.code : null,
      total: grandTotal,
      status: 'Confirmed',
      bookedAt: new Date().toISOString(),
      userName: user ? user.name : 'Rydo Explorer',
      userEmail: user ? user.email : 'guest@rydo.in'
    };

    if (!addBooking(bookingRecord)) {
      showToast('This bike was just booked for those dates. Choose another date range.', 'error');
      return;
    }
    setConfirmedBooking(bookingRecord);
    setIsSuccess(true);
    showToast(`Reservation confirmed for ${bike.name}!`);
  }

  return {
    availableCities,
    city,
    setCity,
    pickup,
    setPickup,
    pickupTime,
    setPickupTime,
    dropoff,
    setDropoff,
    dropoffTime,
    setDropoffTime,
    duration,
    addons,
    setAddons,
    coupon,
    setCoupon,
    appliedDeal,
    couponError,
    isSuccess,
    confirmedBooking,
    bookingConflict,
    days,
    baseCost,
    addonsTotal,
    gstAmount,
    securityDeposit,
    discountAmount,
    grandTotal,
    handleApplyCoupon,
    handleConfirmBooking
  };
}
