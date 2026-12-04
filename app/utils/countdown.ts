export interface CountdownParts {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export type CountdownUnit = keyof CountdownParts;

const UNITS: CountdownUnit[] = [
  'months',
  'days',
  'hours',
  'minutes',
  'seconds',
];

/**
 * Adds calendar months, clamping to the last day of the month
 * (Jan 31 + 1 month = Feb 28 or 29).
 */
export function addMonths(date: Date, count: number): Date {
  const result = new Date(date);
  const dayOfMonth = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + count);
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate();
  result.setDate(Math.min(dayOfMonth, lastDay));
  return result;
}

export function addDays(date: Date, count: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + count);
  return result;
}

/**
 * Breaks the time between two dates into calendar months, days, hours,
 * minutes and seconds. Returns all zeros once `to` has passed.
 */
export function getCountdownParts(from: Date, to: Date): CountdownParts {
  if (to.getTime() <= from.getTime()) {
    return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  let months = 0;
  while (addMonths(from, months + 1).getTime() <= to.getTime()) {
    months++;
  }
  let cursor = addMonths(from, months);

  let days = 0;
  while (addDays(cursor, days + 1).getTime() <= to.getTime()) {
    days++;
  }
  cursor = addDays(cursor, days);

  const totalSeconds = Math.floor((to.getTime() - cursor.getTime()) / 1000);

  return {
    months,
    days,
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/**
 * Drops leading units that are zero, so under a month it shows
 * days, hours, minutes and seconds. Minutes and seconds always show.
 */
export function visibleUnits(parts: CountdownParts): CountdownUnit[] {
  const firstNonZero = UNITS.findIndex((unit) => parts[unit] > 0);
  const minutesIndex = UNITS.indexOf('minutes');
  const start =
    firstNonZero === -1 ? minutesIndex : Math.min(firstNonZero, minutesIndex);
  return UNITS.slice(start);
}

export function unitLabel(unit: CountdownUnit, value: number): string {
  return value === 1 ? unit.slice(0, -1) : unit;
}
