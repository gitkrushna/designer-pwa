import type { CreateDraft, ValidationIssue } from "./types";

export const emptyDraft = (): CreateDraft => ({
  roomPhoto: null,
  materialPhoto: null,
  inspirationPhoto: null,
  placementPreset: "",
});

export function validateDraft(draft: CreateDraft): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!draft.roomPhoto) {
    issues.push({ field: "roomPhoto", message: "Add one clear room photo." });
  }

  if (!draft.materialPhoto) {
    issues.push({ field: "materialPhoto", message: "Add one material photo." });
  }

  if (!draft.placementPreset) {
    issues.push({ field: "placementPreset", message: "Choose where the material should be applied." });
  }

  return issues;
}
