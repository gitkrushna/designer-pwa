import { createMockPreview } from "../image-utils";
import type { AppConfig, CreateDraft, ImageGenerationResult } from "../types";

interface GenerateResponse {
  image?: string;
  message?: string;
}

export async function generatePreview(
  draft: CreateDraft,
  config: AppConfig,
  accessPin: string,
): Promise<ImageGenerationResult> {
  const roomPhoto = draft.roomPhoto;
  const materialPhoto = draft.materialPhoto;

  const hasPlacement = Boolean(draft.placementPreset);
  const hasCustomPrompt = Boolean(draft.customPrompt.trim());

  if (!roomPhoto || !materialPhoto || hasPlacement === hasCustomPrompt) {
    throw new Error("Room photo, material photo, and a placement instruction are required.");
  }

  if (config.mode === "mock") {
    return {
      outputUrl: await createMockPreview(
        roomPhoto.previewUrl,
        materialPhoto.previewUrl,
        draft.placementPreset || "Main wall",
      ),
      mode: "mock",
    };
  }

  const body = new FormData();
  body.append("room", roomPhoto.blob, "room.jpg");
  body.append("material", materialPhoto.blob, "material.jpg");
  if (draft.placementPreset) body.append("placement", draft.placementPreset);
  if (draft.customPrompt.trim()) body.append("customPrompt", draft.customPrompt.trim());
  body.append("roomWidth", String(roomPhoto.width));
  body.append("roomHeight", String(roomPhoto.height));

  if (draft.inspirationPhoto) {
    body.append("inspiration", draft.inspirationPhoto.blob, "inspiration.jpg");
  }

  const response = await fetch("/api/generate", {
    method: "POST",
    headers: accessPin ? { "x-app-pin": accessPin } : undefined,
    body,
  });

  const payload = (await response.json().catch(() => ({}))) as GenerateResponse;
  if (!response.ok || !payload.image) {
    throw new Error(payload.message || "The preview could not be created. Please try again.");
  }

  return { outputUrl: payload.image, mode: "live" };
}
