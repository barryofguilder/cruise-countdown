import { module, test } from 'qunit';
import {
  addMonths,
  getCountdownParts,
  unitLabel,
  visibleUnits,
} from 'cruise-countdown/utils/countdown';

// Dates are built in local time so the tests pass in any time zone.
const at = (y: number, m: number, d: number, h = 0, min = 0, s = 0) =>
  new Date(y, m - 1, d, h, min, s);

module('Unit | Utility | countdown', function () {
  test('counts calendar months, days, hours, minutes and seconds', function (assert) {
    const parts = getCountdownParts(
      at(2026, 12, 4, 9, 30, 15),
      at(2027, 4, 7, 21, 45, 20),
    );
    assert.deepEqual(parts, {
      months: 4,
      days: 3,
      hours: 12,
      minutes: 15,
      seconds: 5,
    });
  });

  test('switches to days once under a month', function (assert) {
    const parts = getCountdownParts(
      at(2027, 3, 10, 0, 0, 0),
      at(2027, 4, 7, 12, 14, 58),
    );
    assert.deepEqual(parts, {
      months: 0,
      days: 28,
      hours: 12,
      minutes: 14,
      seconds: 58,
    });
    assert.deepEqual(visibleUnits(parts), [
      'days',
      'hours',
      'minutes',
      'seconds',
    ]);
  });

  test('shows months when at least a month remains', function (assert) {
    const parts = getCountdownParts(at(2026, 12, 4), at(2027, 1, 4));
    assert.deepEqual(parts, {
      months: 1,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
    assert.deepEqual(visibleUnits(parts), [
      'months',
      'days',
      'hours',
      'minutes',
      'seconds',
    ]);
  });

  test('always keeps minutes and seconds visible', function (assert) {
    const parts = getCountdownParts(
      at(2027, 4, 7, 12, 0, 0),
      at(2027, 4, 7, 12, 0, 30),
    );
    assert.deepEqual(visibleUnits(parts), ['minutes', 'seconds']);
  });

  test('clamps month math to the end of short months', function (assert) {
    assert.strictEqual(
      addMonths(at(2027, 1, 31), 1).getTime(),
      at(2027, 2, 28).getTime(),
    );
    const parts = getCountdownParts(at(2027, 1, 31), at(2027, 3, 1));
    assert.deepEqual(parts, {
      months: 1,
      days: 1,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });

  test('returns zeros once the date has passed', function (assert) {
    const parts = getCountdownParts(at(2027, 4, 8), at(2027, 4, 7));
    assert.deepEqual(parts, {
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });

  test('labels are singular for one', function (assert) {
    assert.strictEqual(unitLabel('days', 1), 'day');
    assert.strictEqual(unitLabel('days', 0), 'days');
    assert.strictEqual(unitLabel('months', 2), 'months');
  });
});
