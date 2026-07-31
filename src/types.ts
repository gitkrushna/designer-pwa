export type AssetRole = "room" | "material" | "inspiration";

export type PlacementPreset =
  | "Main wall"
  | "TV wall"
  | "Bed back wall"
  | "Sofa back wall"
  | "Wardrobe / cabinet"
  | "Ceiling";

export interface UploadedImage {
  id: string;
  role: AssetRole;
  name: string;
  previewUrl: string;
  blob: Blob;
  size: number;
  width: number;
  height: number;
}

export interface CreateDraft {
  roomPhoto: UploadedImage | null;
  materialPhoto: UploadedImage | null;
  inspirationPhoto: UploadedImage | null;
  placementPreset: PlacementPreset | "";
  customPrompt: string;
}

export type ValidationField = "roomPhoto" | "materialPhoto" | "placementInstruction";

export interface ValidationIssue {
  field: ValidationField;
  message: string;
}

export interface AppConfig {
  mode: "mock" | "live";
  pinRequired: boolean;
  model: string;
}

export interface ImageGenerationResult {
  outputUrl: string;
  mode: "mock" | "live";
}
