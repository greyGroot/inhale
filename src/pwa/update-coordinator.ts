import type { PracticeActivityState } from "../features/breathing/index.js";

const DEFAULT_SERVICE_WORKER_URL = "/service-worker.js";
const DEFAULT_CHANNEL_NAME = "inhale-pwa-practice-activity";
const PEER_QUERY_TIMEOUT_MS = 150;

type CoordinatorMessage =
  | {
      readonly type: "ACTIVITY_CHANGED";
      readonly tabId: string;
      readonly state: PracticeActivityState;
    }
  | {
      readonly type: "QUERY_ACTIVITY";
      readonly requestId: string;
      readonly senderId: string;
    }
  | {
      readonly type: "ACTIVITY_REPLY";
      readonly requestId: string;
      readonly tabId: string;
      readonly state: PracticeActivityState;
    }
  | {
      readonly type: "TAB_CLOSING";
      readonly tabId: string;
    };

export interface UpdateCoordinatorOptions {
  readonly getActivityState: () => PracticeActivityState;
  readonly onActivityChange?: (state: PracticeActivityState) => void;
  readonly serviceWorkerUrl?: string;
  readonly channelName?: string;
}

export interface UpdateCoordinator {
  readonly setActivityState: (state: PracticeActivityState) => void;
  readonly canActivateUpdate: () => boolean;
  readonly requestUpdateActivation: () => Promise<boolean>;
  readonly dispose: () => void;
}

export function canActivateWithStates(
  states: readonly PracticeActivityState[],
): boolean {
  return states.every((state) => state === "idle");
}

function isPracticeActivityState(value: unknown): value is PracticeActivityState {
  return (
    value === "idle" ||
    value === "starting" ||
    value === "running" ||
    value === "paused"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCoordinatorMessage(value: unknown): value is CoordinatorMessage {
  if (!isRecord(value) || typeof value.type !== "string") {
    return false;
  }

  switch (value.type) {
    case "ACTIVITY_CHANGED":
      return typeof value.tabId === "string" && isPracticeActivityState(value.state);
    case "QUERY_ACTIVITY":
      return typeof value.requestId === "string" && typeof value.senderId === "string";
    case "ACTIVITY_REPLY":
      return (
        typeof value.requestId === "string" &&
        typeof value.tabId === "string" &&
        isPracticeActivityState(value.state)
      );
    case "TAB_CLOSING":
      return typeof value.tabId === "string";
    default:
      return false;
  }
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function registerUpdateCoordinator(
  options: UpdateCoordinatorOptions,
): UpdateCoordinator {
  const tabId = createId();
  const serviceWorkerUrl = options.serviceWorkerUrl ?? DEFAULT_SERVICE_WORKER_URL;
  const channelName = options.channelName ?? DEFAULT_CHANNEL_NAME;
  const peerStates = new Map<string, PracticeActivityState>();
  const pendingQueries = new Map<string, Map<string, PracticeActivityState>>();
  const activeTimers = new Set<ReturnType<typeof setTimeout>>();

  let disposed = false;

  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel(channelName)
      : undefined;

  const registrationPromise: Promise<ServiceWorkerRegistration | undefined> | undefined =
    typeof navigator !== "undefined" && "serviceWorker" in navigator
      ? navigator.serviceWorker
          .register(serviceWorkerUrl)
          .catch(() => undefined)
      : undefined;

  function postMessage(message: CoordinatorMessage): void {
    if (disposed || !channel) {
      return;
    }
    channel.postMessage(message);
  }

  function handleMessage(event: MessageEvent<unknown>): void {
    if (disposed || !isCoordinatorMessage(event.data)) {
      return;
    }

    const message = event.data;

    switch (message.type) {
      case "ACTIVITY_CHANGED": {
        if (message.tabId !== tabId) {
          peerStates.set(message.tabId, message.state);
        }
        return;
      }
      case "QUERY_ACTIVITY": {
        if (message.senderId !== tabId) {
          postMessage({
            type: "ACTIVITY_REPLY",
            requestId: message.requestId,
            tabId,
            state: options.getActivityState(),
          });
        }
        return;
      }
      case "ACTIVITY_REPLY": {
        if (message.tabId === tabId) {
          return;
        }
        peerStates.set(message.tabId, message.state);
        const replies = pendingQueries.get(message.requestId);
        if (replies) {
          replies.set(message.tabId, message.state);
        }
        return;
      }
      case "TAB_CLOSING": {
        peerStates.delete(message.tabId);
        return;
      }
      default: {
        const _exhaustive: never = message;
        return _exhaustive;
      }
    }
  }

  channel?.addEventListener("message", handleMessage);

  function collectAllStates(): Promise<PracticeActivityState[]> {
    if (disposed || !channel) {
      return Promise.resolve([options.getActivityState()]);
    }

    const requestId = createId();
    const replies = new Map<string, PracticeActivityState>();
    pendingQueries.set(requestId, replies);

    postMessage({
      type: "QUERY_ACTIVITY",
      requestId,
      senderId: tabId,
    });

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        activeTimers.delete(timer);
        pendingQueries.delete(requestId);

        const combined = new Map<string, PracticeActivityState>(peerStates);
        for (const [peerId, state] of replies) {
          combined.set(peerId, state);
        }

        resolve([options.getActivityState(), ...combined.values()]);
      }, PEER_QUERY_TIMEOUT_MS);

      activeTimers.add(timer);
    });
  }

  return {
    setActivityState(state) {
      options.onActivityChange?.(state);
      postMessage({
        type: "ACTIVITY_CHANGED",
        tabId,
        state,
      });
    },

    canActivateUpdate() {
      return canActivateWithStates([
        options.getActivityState(),
        ...peerStates.values(),
      ]);
    },

    async requestUpdateActivation() {
      if (disposed) {
        return false;
      }

      const states = await collectAllStates();
      if (disposed || !canActivateWithStates(states)) {
        return false;
      }

      const registration = registrationPromise
        ? await registrationPromise
        : undefined;
      const waitingWorker = registration?.waiting;

      if (!waitingWorker || disposed) {
        return false;
      }

      waitingWorker.postMessage({ type: "ACTIVATE_UPDATE" });
      return true;
    },

    dispose() {
      if (disposed) {
        return;
      }

      if (channel) {
        channel.postMessage({
          type: "TAB_CLOSING",
          tabId,
        } satisfies CoordinatorMessage);
        channel.removeEventListener("message", handleMessage);
        channel.close();
      }

      disposed = true;
      for (const timer of activeTimers) {
        clearTimeout(timer);
      }
      activeTimers.clear();
      pendingQueries.clear();
      peerStates.clear();
    },
  };
}
