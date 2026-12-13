export function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateDaysDifference(startStr, endStr) {
  if (!startStr || !endStr) return 1;
  const start = new Date(startStr);
  const end = new Date(endStr);
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}

export function calculateRentalDuration(startDate, startTime = '09:00', endDate, endTime = '09:00') {
  if (!startDate || !endDate) {
    return { days: 1, hours: 24, extraHours: 0, billableDays: 1, isValid: true };
  }
  const start = new Date(`${startDate}T${startTime || '09:00'}:00`);
  const end = new Date(`${endDate}T${endTime || '09:00'}:00`);
  const diffMs = end.getTime() - start.getTime();
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return { days: 0, hours: 0, extraHours: 0, billableDays: 1, isValid: false };
  }
  const totalHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
  const fullDays = Math.floor(totalHours / 24);
  const extraHours = totalHours % 24;
  const billableDays = Math.max(1, Math.ceil(totalHours / 24));
  return {
    days: fullDays,
    hours: totalHours,
    extraHours,
    billableDays,
    isValid: true
  };
}
