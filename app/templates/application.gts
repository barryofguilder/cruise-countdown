import { pageTitle } from 'ember-page-title';
import CruiseCountdown from 'cruise-countdown/components/cruise-countdown';
import { CRUISE } from 'cruise-countdown/config/cruise';

<template>
  {{pageTitle CRUISE.title}}

  <main
    class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-linear-to-b from-cyan-600 via-teal-700 to-blue-900 px-4 pt-12 pb-40 text-center"
  >
    {{!
      Colors iPhone Safari's status bar area to match the top of the page.
      Safari 26 and later copy the color of a solid fixed element touching
      the top edge into that bar. Without one it uses the html background,
      which is sand to match the bottom (see app.css). A 1px strip was too
      thin for Safari to notice. A fixed element at the bottom would also
      work, but Safari then paints a solid bar that hides the waves.
    }}
    <div
      class="pointer-events-none fixed inset-x-0 top-0 z-10 h-4 bg-cyan-600"
      aria-hidden="true"
    ></div>

    {{! Sun glow }}
    <div
      class="pointer-events-none absolute -top-40 -right-40 z-20 size-72 rounded-full bg-amber-300/60 blur-3xl sm:-top-24 sm:-right-24 sm:size-80"
      aria-hidden="true"
    ></div>

    <div class="relative z-30">
      <span class="text-6xl" aria-hidden="true">🌴☀️</span>
      <h1
        class="mt-4 text-4xl font-extrabold tracking-tight text-amber-200 drop-shadow sm:text-6xl"
      >
        {{CRUISE.title}}
      </h1>
      <div class="mt-6">
        <CruiseCountdown
          @departure={{CRUISE.departure}}
          @timeZone={{CRUISE.timeZone}}
        />
      </div>
    </div>

    {{! Waves }}
    <svg
      class="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full"
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        class="fill-cyan-300/30"
        d="M0,64 C240,128 480,0 720,48 C960,96 1200,16 1440,64 L1440,160 L0,160 Z"
      />
      <path
        class="fill-teal-200/30"
        d="M0,112 C240,64 480,144 720,104 C960,64 1200,136 1440,96 L1440,160 L0,160 Z"
      />
      <path
        class="fill-amber-100/80"
        d="M0,144 C360,120 720,160 1080,136 C1260,124 1380,140 1440,136 L1440,160 L0,160 Z"
      />
    </svg>
  </main>

  {{outlet}}
</template>
