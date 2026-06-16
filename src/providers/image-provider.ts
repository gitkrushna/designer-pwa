import { createMockPreview } from "../image-utils";
import type { CreateDraft } from "../types";

export interface ImageGenerationResult {
  outputUrl: string;
}

export interface ImageProvider {
  generatePreview: (draft: CreateDraft) => Promise<ImageGenerationResult>;
}

export class MockImageProvider implements ImageProvider {
  async generatePreview(draft: CreateDraft): Promise<ImageGenerationResult> {
    const roomPhoto = draft.roomPhotos[0];
    const materialPhoto = draft.materialPhotos[0];

    if (!roomPhoto || !materialPhoto) {
      throw new Error("Room and material photos are required.");
    }

    return {
      outputUrl: await createMockPreview(roomPhoto.previewUrl, materialPhoto.previewUrl, draft.placementPreset),
    };
  }
}

export const imageProvider: ImageProvider = new MockImageProvider();
