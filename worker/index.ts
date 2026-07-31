interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
  OPENAI_API_KEY?: string;
  OPENAI_IMAGE_MODEL?: string;
  OPENAI_IMAGE_QUALITY?: string;
  GENERATIONS_ENABLED?: string;
  APP_ACCESS_PIN_HASH?: string;
}

const allowedPlacements = new Set([
  "Main wall",
  "TV wall",
  "Bed back wall",
  "Sofa back wall",
  "Wardrobe / cabinet",
  "Ceiling",
]);

const maxInputBytes = 8 * 1024 * 1024;
const maxCustomPromptLength = 300;

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/config" && request.method === "GET") {
      const pinRequired = Boolean(env.APP_ACCESS_PIN_HASH);
      const live =
        env.GENERATIONS_ENABLED === "true" &&
        Boolean(env.OPENAI_API_KEY) &&
        pinRequired;

      return json({
        mode: live ? "live" : "mock",
        pinRequired: live,
        model: live ? env.OPENAI_IMAGE_MODEL || "gpt-image-2" : "Demo mode",
      });
    }

    if (url.pathname === "/api/access" && request.method === "POST") {
      if (!env.APP_ACCESS_PIN_HASH) return json({ ok: true });
      const valid = await verifyPin(request.headers.get("x-app-pin"), env.APP_ACCESS_PIN_HASH);
      return valid ? json({ ok: true }) : json({ message: "Incorrect PIN." }, 401);
    }

    if (url.pathname === "/api/generate" && request.method === "POST") {
      return generateImage(request, env);
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ message: "Not found." }, 404);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (
      assetResponse.status === 404 &&
      request.method === "GET" &&
      request.headers.get("accept")?.includes("text/html")
    ) {
      return env.ASSETS.fetch(new Request(new URL("/", request.url), request));
    }

    return assetResponse;
  },
};

async function generateImage(request: Request, env: Env) {
  if (env.GENERATIONS_ENABLED !== "true" || !env.OPENAI_API_KEY) {
    return json({ message: "AI generation is not enabled yet." }, 503);
  }

  if (!env.APP_ACCESS_PIN_HASH) {
    return json({ message: "Live generation requires a protected shop PIN." }, 503);
  }

  if (!(await verifyPin(request.headers.get("x-app-pin"), env.APP_ACCESS_PIN_HASH))) {
    return json({ message: "Incorrect PIN." }, 401);
  }

  let input: FormData;
  try {
    input = await request.formData();
  } catch {
    return json({ message: "The uploaded photos could not be read." }, 400);
  }

  const room = input.get("room");
  const material = input.get("material");
  const inspiration = input.get("inspiration");
  const placementValue = input.get("placement");
  const customPromptValue = input.get("customPrompt");
  const roomWidth = numberField(input.get("roomWidth"));
  const roomHeight = numberField(input.get("roomHeight"));

  if (!(room instanceof File) || !(material instanceof File)) {
    return json({ message: "Room and material photos are required." }, 400);
  }

  if (!isValidImage(room) || !isValidImage(material)) {
    return json({ message: "Use valid JPG, PNG, or WebP photos below 8 MB." }, 400);
  }

  if (inspiration && (!(inspiration instanceof File) || !isValidImage(inspiration))) {
    return json({ message: "The inspiration photo is not valid." }, 400);
  }

  if (
    placementValue &&
    (typeof placementValue !== "string" || !allowedPlacements.has(placementValue))
  ) {
    return json({ message: "Choose a valid placement." }, 400);
  }

  const placement =
    typeof placementValue === "string" && allowedPlacements.has(placementValue)
      ? placementValue
      : null;
  const customPrompt =
    typeof customPromptValue === "string" ? customPromptValue.trim() : "";

  if (customPrompt.length > maxCustomPromptLength) {
    return json({ message: "Keep the custom prompt below 300 characters." }, 400);
  }

  if (Boolean(placement) === Boolean(customPrompt)) {
    return json({ message: "Choose one placement preset or add one custom prompt." }, 400);
  }

  const openAiBody = new FormData();
  openAiBody.append("model", env.OPENAI_IMAGE_MODEL || "gpt-image-2");
  openAiBody.append("quality", imageQuality(env.OPENAI_IMAGE_QUALITY));
  openAiBody.append("size", outputSize(roomWidth, roomHeight));
  openAiBody.append("image[]", room, "room.jpg");
  openAiBody.append("image[]", material, "material.jpg");

  if (inspiration instanceof File) {
    openAiBody.append("image[]", inspiration, "inspiration.jpg");
  }

  openAiBody.append(
    "prompt",
    generationPrompt(placement, customPrompt || null, inspiration instanceof File),
  );

  let openAiResponse: Response;
  try {
    openAiResponse = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: openAiBody,
    });
  } catch {
    return json({ message: "The image service is temporarily unavailable. Please try again." }, 502);
  }

  const payload = (await openAiResponse.json().catch(() => ({}))) as {
    data?: Array<{ b64_json?: string }>;
    error?: { message?: string };
  };

  if (!openAiResponse.ok || !payload.data?.[0]?.b64_json) {
    const message =
      openAiResponse.status === 429
        ? "The image service is busy or its spending limit was reached."
        : payload.error?.message || "The AI could not create this preview.";
    return json({ message }, openAiResponse.status >= 500 ? 502 : 422);
  }

  return json({
    image: `data:image/png;base64,${payload.data[0].b64_json}`,
  });
}

function generationPrompt(
  placement: string | null,
  customPrompt: string | null,
  hasInspiration: boolean,
) {
  const targetInstruction = placement
    ? `Apply Image 2 only to the ${placement.toLowerCase()} in Image 1.`
    : `Use this seller instruction only to identify the target surface: "${customPrompt}".`;

  return [
    "Create one photorealistic customer-decision preview by editing the supplied room photograph.",
    "Image 1 is the exact room photo and must remain the base composition.",
    "Image 2 is the exact wall-surface material to apply.",
    hasInspiration
      ? "Image 3 is inspiration for overall mood only. Do not copy its material, furniture, architecture, or layout."
      : "",
    targetInstruction,
    "Change only that surface. Keep everything else exactly the same.",
    "Preserve the original camera angle, room geometry, wall boundaries, furniture, floor, ceiling, windows, doors, fixtures, lighting direction, shadows, and color balance.",
    "Fit the supplied material with believable real-world scale, pattern continuity, perspective, edge alignment, occlusion, surface texture, and natural light response.",
    "The result must look like the same real room after professional installation, not a redesigned room, 3D render, collage, or marketing image.",
    "Do not add, remove, move, restyle, beautify, or repair any unrelated object.",
    "No extra decor, furniture, people, text, logos, borders, or watermarks.",
  ]
    .filter(Boolean)
    .join("\n");
}

function isValidImage(file: File) {
  return (
    file.size > 0 &&
    file.size <= maxInputBytes &&
    ["image/jpeg", "image/png", "image/webp"].includes(file.type)
  );
}

function imageQuality(value?: string) {
  return value === "low" || value === "medium" || value === "high" ? value : "high";
}

function outputSize(width: number, height: number) {
  if (!width || !height) return "1536x1024";

  const ratio = Math.min(3, Math.max(1 / 3, width / height));
  if (ratio >= 1) {
    return `1536x${nearest16(Math.max(512, 1536 / ratio))}`;
  }
  return `${nearest16(Math.max(512, 1536 * ratio))}x1536`;
}

function nearest16(value: number) {
  return Math.round(value / 16) * 16;
}

function numberField(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return 0;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

async function verifyPin(pin: string | null, expectedHash: string) {
  if (!pin || !/^\d{4,8}$/.test(pin)) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pin));
  const actualHash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return constantTimeEqual(actualHash, expectedHash.toLowerCase());
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export default worker;
