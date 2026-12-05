import Application from '@ember/application';
import compatModules from '@embroider/virtual/compat-modules';
import Resolver from 'ember-resolver';
import loadInitializers from 'ember-load-initializers';
import config from 'cruise-countdown/config/environment';
import './styles/app.css';
import { importSync, isDevelopingApp, macroCondition } from '@embroider/macros';
import setupInspector from '@embroider/legacy-inspector-support/ember-source-4.12';

if (macroCondition(isDevelopingApp())) {
  importSync('./deprecation-workflow');
}

// The countdown lives in a folder (rootURL, like /cruise-countdown/). Someone
// typing barryofguilder.com/cruise-countdown without the last slash wouldn't
// match it, so add the slash before the router reads the address.
if (`${window.location.pathname}/` === config.rootURL) {
  window.history.replaceState(
    window.history.state,
    '',
    `${config.rootURL}${window.location.search}${window.location.hash}`,
  );
}

// Save the app on the phone so it opens offline. See lib/service-worker.js.
// Only the production build has a service worker.
if (config.environment === 'production' && 'serviceWorker' in navigator) {
  // A new deploy's service worker takes over the open page. Reload once so
  // the page shows the new version instead of running the old code. The
  // first install also takes over, but there's nothing new to show then.
  if (navigator.serviceWorker.controller) {
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${config.rootURL}sw.js`)
      .then((registration) => {
        // The browser checks for a new version when the page loads. A home
        // screen app coming back from the background doesn't reload, so
        // check then too. Offline, the check fails, which is fine.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            registration.update().catch(() => {});
          }
        });
      })
      .catch((error: unknown) => {
        console.error('Could not set up offline use', error);
      });
  });
}

export default class App extends Application {
  modulePrefix = config.modulePrefix;
  podModulePrefix = config.podModulePrefix;
  Resolver = Resolver.withModules(compatModules);
  inspector = setupInspector(this);
}

loadInitializers(App, config.modulePrefix, compatModules);
