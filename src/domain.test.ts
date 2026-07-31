import { describe, expect, it } from "vitest";
import { emptyDraft, validateDraft } from "./domain";

describe("validateDraft", () => {
  it("requires only room, material, and placement", () => {
    const issues = validateDraft(emptyDraft());
    expect(issues.map((issue) => issue.field)).toEqual([
      "roomPhoto",
      "materialPhoto",
      "placementPreset",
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
});
