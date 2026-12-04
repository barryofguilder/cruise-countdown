import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { registerDestructor } from '@ember/destroyable';
import type Owner from '@ember/owner';
import {
  getCountdownParts,
  unitLabel,
  visibleUnits,
  type CountdownParts,
  type CountdownUnit,
} from 'cruise-countdown/utils/countdown';

interface CruiseCountdownSignature {
  Args: {
    departure: Date;
    timeZone: string;
  };
}

const partValue = (parts: CountdownParts, unit: CountdownUnit) => parts[unit];

export default class CruiseCountdown extends Component<CruiseCountdownSignature> {
  @tracked now = new Date();

  constructor(owner: Owner, args: CruiseCountdownSignature['Args']) {
    super(owner, args);

    let timer: ReturnType<typeof setTimeout>;
    // Tick on each whole second so the display never skips or lags a second.
    const tick = () => {
      this.now = new Date();
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    timer = setTimeout(tick, 1000 - (Date.now() % 1000));

    registerDestructor(this, () => clearTimeout(timer));
  }

  /** The time left, or null once it's cruise time. */
  get countdown() {
    if (this.now.getTime() >= this.args.departure.getTime()) {
      return null;
    }
    return getCountdownParts(this.now, this.args.departure);
  }

  get departureIso() {
    return this.args.departure.toISOString();
  }

  get departureLabel() {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: this.args.timeZone,
    }).format(this.args.departure);
  }

  <template>
    {{#if this.countdown}}
      {{#let this.countdown as |parts|}}
        <p class="text-lg text-cyan-50 sm:text-xl">
          How long until we leave for our cruise
        </p>
        <ul
          class="mt-8 flex justify-center gap-1.5 sm:flex-wrap sm:gap-4"
          data-test-countdown
        >
          {{#each (visibleUnits parts) as |unit|}}
            <li
              class="flex max-w-24 min-w-0 flex-1 flex-col items-center rounded-xl bg-blue-950/35 px-1 py-4 shadow-lg ring-1 ring-white/30 backdrop-blur sm:w-32 sm:max-w-none sm:flex-none sm:rounded-2xl sm:px-3 sm:py-5"
              data-test-unit={{unit}}
            >
              <span
                class="text-3xl font-bold tabular-nums text-white sm:text-6xl"
              >
                {{partValue parts unit}}
              </span>
              <span
                class="mt-1 text-xs font-semibold uppercase text-amber-200 sm:mt-2 sm:text-base sm:tracking-wide"
              >
                {{unitLabel unit (partValue parts unit)}}
              </span>
            </li>
          {{/each}}
        </ul>
      {{/let}}
    {{else}}
      <p
        class="text-5xl font-bold text-white sm:text-7xl"
        data-test-cruise-time
      >
        It's cruise time! 🚢
      </p>
    {{/if}}

    <p class="mt-10 text-base text-cyan-50">
      We leave
      <time
        datetime={{this.departureIso}}
        class="font-semibold text-white"
        data-test-departure
      >
        {{this.departureLabel}}
      </time>
    </p>
  </template>
}
