import { afterEach, describe, expect, it } from "vitest";
import type { PracticeActivityState } from "../features/breathing/index.js";
import {
  canActivateWithStates,
  registerUpdateCoordinator,
  type UpdateCoordinator,
} from "./update-coordinator.js";

describe("canActivateWithStates", () => {
  it("returns true when there are no tabs or all tabs are idle", () => {
    expect(canActivateWithStates([])).toBe(true);
    expect(canActivateWithStates(["idle"])).toBe(true);
    expect(canActivateWithStates(["idle", "idle"])).toBe(true);
  });

  it.each<PracticeActivityState>(["starting", "running", "paused"])(
    "returns false when any tab is %s",
    (activeState) => {
      expect(canActivateWithStates([activeState])).toBe(false);
      expect(canActivateWithStates(["idle", activeState])).toBe(false);
      expect(canActivateWithStates([activeState, "idle"])).toBe(false);
    },
  );
});

describe("registerUpdateCoordinator", () => {
  const coordinators: UpdateCoordinator[] = [];

  afterEach(() => {
    while (coordinators.length > 0) {
      coordinators.pop()?.dispose();
    }
  });

  it.each<PracticeActivityState>(["starting", "running", "paused"])(
    "defers update activation when activity state is %s",
    async (activityState) => {
      const coordinator = registerUpdateCoordinator({
        getActivityState: () => activityState,
      });
      coordinators.push(coordinator);

      expect(coordinator.canActivateUpdate()).toBe(false);
      await expect(coordinator.requestUpdateActivation()).resolves.toBe(false);
    },
  );

  it("allows update activation when activity state is idle", () => {
    const coordinator = registerUpdateCoordinator({
      getActivityState: () => "idle",
    });
    coordinators.push(coordinator);

    expect(coordinator.canActivateUpdate()).toBe(true);
  });
});
