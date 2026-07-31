import { describe, expect, it } from "vitest";
import worker, { type Env } from "./index";

const assets = {
  fetch: async () => new Response("asset"),
};

describe("Designer worker", () => {
  it("stays in no-cost demo mode without runtime secrets", async () => {
    const response = await worker.fetch(
      new Request("https://designer.test/api/config"),
      { ASSETS: assets } satisfies Env,
    );

    expect(await response.json()).toEqual({
      mode: "mock",
      pinRequired: false,
      model: "Demo mode",
    });
  });

  it("enables live mode only when generation, key, and PIN hash are configured", async () => {
    const response = await worker.fetch(
      new Request("https://designer.test/api/config"),
      {
        ASSETS: assets,
        GENERATIONS_ENABLED: "true",
        OPENAI_API_KEY: "test-key",
        APP_ACCESS_PIN_HASH:
          "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4",
      } satisfies Env,
    );

    expect(await response.json()).toMatchObject({
      mode: "live",
      pinRequired: true,
      model: "gpt-image-2",
    });
  });

  it("rejects an incorrect shop PIN", async () => {
    const response = await worker.fetch(
      new Request("https://designer.test/api/access", {
        method: "POST",
        headers: { "x-app-pin": "0000" },
      }),
      {
        ASSETS: assets,
        APP_ACCESS_PIN_HASH:
          "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4",
      } satisfies Env,
    );

    expect(response.status).toBe(401);
  });

  it("requires exactly one placement preset or custom prompt", async () => {
    const formData = new FormData();
    formData.append("room", new Blob(["room"], { type: "image/jpeg" }), "room.jpg");
    formData.append(
      "material",
      new Blob(["material"], { type: "image/jpeg" }),
      "material.jpg",
    );

    const response = await worker.fetch(
      new Request("https://designer.test/api/generate", {
        method: "POST",
        headers: { "x-app-pin": "1234" },
        body: formData,
      }),
      {
        ASSETS: assets,
        GENERATIONS_ENABLED: "true",
        OPENAI_API_KEY: "test-key",
        APP_ACCESS_PIN_HASH:
          "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4",
      } satisfies Env,
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Choose one placement preset or add one custom prompt.",
    });
  });
});
