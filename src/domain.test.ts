import { describe, expect, it } from "vitest";
import { emptyDraft, validateDraft } from "./domain";

describe("validateDraft", () => {
  it("requires room, material, and one placement instruction", () => {
    const issues = validateDraft(emptyDraft());
    expect(issues.map((issue) => issue.field)).toEqual([
      "roomPhoto",
      "materialPhoto",
      "placementInstruction",
    ]);
  });

  it("keeps inspiration optional", () => {
    const draft = emptyDraft();
    const blob = new Blob(["photo"], { type: "image/jpeg" });
    draft.roomPhoto = {
      id: "room",
      role: "room",
      name: "room.jpg",
      previewUrl: "blob:room",
      blob,
      size: 5,
      width: 1200,
      height: 900,
    };
    draft.materialPhoto = {
      id: "material",
      role: "material",
      name: "material.jpg",
      previewUrl: "blob:material",
      blob,
      size: 5,
      width: 900,
      height: 900,
    };
    draft.placementPreset = "Main wall";

    expect(validateDraft(draft)).toEqual([]);
  });

  it("accepts a custom prompt instead of a placement preset", () => {
    const draft = emptyDraft();
    const blob = new Blob(["photo"], { type: "image/jpeg" });
    const image = {
      id: "image",
      role: "room" as const,
      name: "photo.jpg",
      previewUrl: "blob:photo",
      blob,
      size: 5,
      width: 1200,
      height: 900,
    };
    draft.roomPhoto = image;
    draft.materialPhoto = { ...image, id: "material", role: "material" };
    draft.customPrompt = "Apply it to the wall beside the window.";

    expect(validateDraft(draft)).toEqual([]);
  });

  it("does not accept a preset and custom prompt together", () => {
    const draft = emptyDraft();
    draft.placementPreset = "Main wall";
    draft.customPrompt = "Apply it beside the window.";

    expect(validateDraft(draft).map((issue) => issue.field)).toContain(
      "placementInstruction",
    );
  });
});
