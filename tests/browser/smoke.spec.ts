import { expect, test } from "@playwright/test";

test("initial load renders Inhale header without console or page errors", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await page.goto("/");

  await expect(page.locator("header")).toContainText("Inhale");
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("cold offline reopen serves app shell and precached audio", async ({
  context,
  page,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  const hasController = await page.evaluate(
    () => navigator.serviceWorker.controller !== null,
  );
  if (!hasController) {
    await page.reload();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
  }

  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller !== null),
    )
    .toBe(true);

  await context.setOffline(true);

  await page.reload();
  await expect(page.locator("header")).toContainText("Inhale");

  const audioStatus = await page.evaluate(async () => {
    const response = await fetch("/audio/starter-ping.wav");
    return response.status;
  });
  expect(audioStatus).toBe(200);
});

test("update deferral blocks activation while any tab is not idle", async ({
  context,
  page,
}) => {
  await page.goto("/");
  await page.waitForFunction(
    () => window.__INHALE_PWA_COORDINATOR__ !== undefined,
  );

  for (const state of ["running", "starting", "paused"] as const) {
    const result = await page.evaluate(async (nextState) => {
      const coordinator = window.__INHALE_PWA_COORDINATOR__;
      if (!coordinator) {
        throw new Error("Update coordinator not registered");
      }
      coordinator.setActivityState(nextState);
      return {
        canActivate: coordinator.canActivateUpdate(),
        activated: await coordinator.requestUpdateActivation(),
      };
    }, state);

    expect(result.canActivate).toBe(false);
    expect(result.activated).toBe(false);
  }

  const idleCanActivate = await page.evaluate(() => {
    const coordinator = window.__INHALE_PWA_COORDINATOR__;
    if (!coordinator) {
      throw new Error("Update coordinator not registered");
    }
    coordinator.setActivityState("idle");
    return coordinator.canActivateUpdate();
  });
  expect(idleCanActivate).toBe(true);

  const secondTab = await context.newPage();
  await secondTab.goto("/");
  await secondTab.waitForFunction(
    () => window.__INHALE_PWA_COORDINATOR__ !== undefined,
  );

  await secondTab.evaluate(() => {
    window.__INHALE_PWA_COORDINATOR__?.setActivityState("running");
  });

  await expect
    .poll(() =>
      page.evaluate(() => window.__INHALE_PWA_COORDINATOR__?.canActivateUpdate()),
    )
    .toBe(false);

  const blockedByPeer = await page.evaluate(async () => {
    const coordinator = window.__INHALE_PWA_COORDINATOR__;
    if (!coordinator) {
      throw new Error("Update coordinator not registered");
    }
    return coordinator.requestUpdateActivation();
  });
  expect(blockedByPeer).toBe(false);

  await secondTab.evaluate(() => {
    window.__INHALE_PWA_COORDINATOR__?.setActivityState("idle");
  });

  await expect
    .poll(() =>
      page.evaluate(() => window.__INHALE_PWA_COORDINATOR__?.canActivateUpdate()),
    )
    .toBe(true);

  await secondTab.close();
});
