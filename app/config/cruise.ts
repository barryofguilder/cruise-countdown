/**
 * The one place to set the trip details.
 *
 * `departure` is when we leave home for the cruise (8 AM the day before
 * boarding). It includes the UTC offset (EDT is -04:00) so the countdown is
 * correct no matter what time zone the viewer is in. `timeZone` is only used
 * to display the departure time in Eastern time.
 */
export const CRUISE = {
  title: 'Cruise 2027 Countdown',
  departure: new Date('2027-06-11T08:00:00-04:00'),
  timeZone: 'America/New_York',
} as const;
