import type { CreateDraft, ValidationIssue } from "./types";

export const emptyDraft = (): CreateDraft => ({
  roomPhoto: null,
  materialPhoto: null,
  inspirationPhoto: null,
  placementPreset: "",
  customPrompt: "",
});

export function validateDraft(draft: CreateDraft): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!draft.roomPhoto) {
    issues.push({ field: "roomPhoto", message: "Add one clear room photo." });
  }

  if (!draft.materialPhoto) {
    issues.push({ field: "materialPhoto", message: "Add one material photo." });
  }

  const hasPlacement = Boolean(draft.placementPreset);
  const hasCustomPrompt = Boolean(draft.customPrompt.trim());

  if (hasPlacement === hasCustomPrompt) {
    issues.push({
      field: "placementInstruction",
      message: "Choose either a placement or a custom prompt.",
    });
  }

  return issues;
}
