import { describe, expect, it } from "vitest";
import { creditTone, emptyDraft, nextBalance, validateDraft } from "./domain";

describe("validateDraft", () => {
  it("requires room, material, placement, and credits", () => {
    const issues = validateDraft(emptyDraft(), 0);

    expect(issues.map((issue) => issue.field)).toEqual([
      "roomPhotos",
      "materialPhotos",
      "placementPreset",
      "credits",
    ]);
  });

  it("requires custom note for other placement", () => {
    const draft = emptyDraft();
    draft.roomPhotos.push({ id: "r", role: "room", name: "room.jpg", previewUrl: "blob:r", size: 1 });
    draft.materialPhotos.push({ id: "m", role: "material", name: "mat.jpg", previewUrl: "blob:m", size: 1 });
    draft.placementPreset = "Other";

    expect(validateDraft(draft, 5).some((issue) => issue.field === "customPlacementNote")).toBe(true);
  });
});

describe("credits", () => {
  it("uses green, orange, red states", () => {
    expect(creditTone(10)).toBe("green");
    expect(creditTone(5)).toBe("orange");
    expect(creditTone(3)).toBe("red");
  });

  it("never returns a negative balance", () => {
    expect(nextBalance(0, -1)).toBe(0);
  });
});

