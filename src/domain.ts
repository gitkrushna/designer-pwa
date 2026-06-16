import type { CreateDraft, ValidationIssue } from "./types";

export const initialCredits = 5;

export const emptyDraft = (): CreateDraft => ({
  roomPhotos: [],
  materialPhotos: [],
  inspiration: [],
  extraReferences: [],
  placementPreset: "",
  customPlacementNote: "",
  materialCategory: "",
  finalNote: "",
  extraReferenceNote: "",
  maskStrokes: [],
});

export function cloneDraft(draft: CreateDraft): CreateDraft {
  return {
    ...draft,
    roomPhotos: draft.roomPhotos.map((image) => ({ ...image })),
    materialPhotos: draft.materialPhotos.map((image) => ({ ...image })),
    inspiration: draft.inspiration.map((image) => ({ ...image })),
    extraReferences: draft.extraReferences.map((image) => ({ ...image })),
    maskStrokes: draft.maskStrokes.map((stroke) => ({
      ...stroke,
      points: stroke.points.map((point) => ({ ...point })),
    })),
  };
}

export function validateDraft(draft: CreateDraft, credits: number): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (draft.roomPhotos.length === 0) {
    issues.push({ field: "roomPhotos", message: "Add at least 1 room photo." });
  }

  if (draft.materialPhotos.length === 0) {
    issues.push({ field: "materialPhotos", message: "Add at least 1 material photo." });
  }

  if (!draft.placementPreset) {
    issues.push({ field: "placementPreset", message: "Choose where to apply the material." });
  }

  if (draft.placementPreset === "Other" && draft.customPlacementNote.trim().length === 0) {
    issues.push({ field: "customPlacementNote", message: "Describe the custom placement." });
  }

  const extraMissingLabel = draft.extraReferences.some((image) => !image.label);
  if (extraMissingLabel) {
    issues.push({ field: "extraReferences", message: "Choose what each extra image is for." });
  }

  if (credits <= 0) {
    issues.push({ field: "credits", message: "Recharge credits before creating a preview." });
  }

  return issues;
}

export function creditTone(credits: number): "green" | "orange" | "red" {
  if (credits <= 3) return "red";
  if (credits <= 5) return "orange";
  return "green";
}

export function nextBalance(current: number, delta: number) {
  return Math.max(0, current + delta);
}
