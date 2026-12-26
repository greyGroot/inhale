import "../shared/styles/tokens.css";
import { getAppCopy } from "../shared/i18n/index.js";
import type { PracticeActivityState } from "../features/breathing/index.js";
import { registerUpdateCoordinator } from "../pwa/update-coordinator.js";

export function mountApp(root: HTMLElement): {
  setPracticeActivity: (state: PracticeActivityState) => void;
} {
  const copy = getAppCopy("en");
  const header = document.createElement("header");
  header.className = "app-header";

  const title = document.createElement("h1");
  title.className = "app-header__title";
  title.textContent = copy.appName;

  header.appendChild(title);
  root.replaceChildren(header);

  let currentActivity: PracticeActivityState = "idle";

  return {
    setPracticeActivity(state: PracticeActivityState): void {
      currentActivity = state;
      window.__INHALE_PRACTICE_STATE__ = currentActivity;
    },
  };
}

declare global {
  interface Window {
    __INHALE_PRACTICE_STATE__?: PracticeActivityState;
    __INHALE_PWA_COORDINATOR__?: ReturnType<typeof registerUpdateCoordinator>;
  }
}

const appRoot = document.getElementById("app");
if (appRoot) {
  const mounted = mountApp(appRoot);
  let practiceState: PracticeActivityState = "idle";
  window.__INHALE_PRACTICE_STATE__ = practiceState;

  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    window.__INHALE_PWA_COORDINATOR__ = registerUpdateCoordinator({
      getActivityState: () => practiceState,
      onActivityChange: (next) => {
        practiceState = next;
        mounted.setPracticeActivity(next);
      },
    });
  }
}
