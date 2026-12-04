import { module, test } from 'qunit';
import { setupRenderingTest } from 'cruise-countdown/tests/helpers';
import { render } from '@ember/test-helpers';
import CruiseCountdown from 'cruise-countdown/components/cruise-countdown';

const DAY_MS = 24 * 60 * 60 * 1000;

module('Integration | Component | cruise-countdown', function (hooks) {
  setupRenderingTest(hooks);

  test('shows days, hours, minutes and seconds when under a month away', async function (assert) {
    const departure = new Date(Date.now() + 10 * DAY_MS + 5000);

    await render(
      <template>
        <CruiseCountdown
          @departure={{departure}}
          @timeZone="America/New_York"
        />
      </template>,
    );

    assert.dom('[data-test-unit]').exists({ count: 4 });
    assert.dom('[data-test-unit="months"]').doesNotExist();
    assert.dom('[data-test-unit="days"]').includesText('10');
    assert.dom('[data-test-unit="days"]').includesText('days');
  });

  test('shows months when more than a month away', async function (assert) {
    const departure = new Date(Date.now() + 100 * DAY_MS);

    await render(
      <template>
        <CruiseCountdown
          @departure={{departure}}
          @timeZone="America/New_York"
        />
      </template>,
    );

    assert.dom('[data-test-unit="months"]').exists();
    assert.dom('[data-test-unit]').exists({ count: 5 });
  });

  test("says it's cruise time once we leave", async function (assert) {
    const departure = new Date(Date.now() - 1000);

    await render(
      <template>
        <CruiseCountdown
          @departure={{departure}}
          @timeZone="America/New_York"
        />
      </template>,
    );

    assert.dom('[data-test-cruise-time]').hasText("It's cruise time! 🚢");
    assert.dom('[data-test-countdown]').doesNotExist();
  });

  test('shows the departure in Eastern time without a time zone name', async function (assert) {
    const departure = new Date('2027-06-11T08:00:00-04:00');

    await render(
      <template>
        <CruiseCountdown
          @departure={{departure}}
          @timeZone="America/New_York"
        />
      </template>,
    );

    assert
      .dom('[data-test-departure]')
      .hasText('Friday, June 11, 2027 at 8:00 AM');
  });
});
