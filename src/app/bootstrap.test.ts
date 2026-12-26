import { afterEach, describe, expect, it } from "vitest";
import { mountApp } from "./bootstrap.js";

describe("mountApp", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    delete window.__INHALE_PRACTICE_STATE__;
  });

  it("renders a header with an h1 titled Inhale", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);

    mountApp(root);

    const heading = root.querySelector("header h1");
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toBe("Inhale");
  });

  it("updates window.__INHALE_PRACTICE_STATE__ when setPracticeActivity is called", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);

    const app = mountApp(root);
    app.setPracticeActivity("running");

    expect(window.__INHALE_PRACTICE_STATE__).toBe("running");
  });
});
