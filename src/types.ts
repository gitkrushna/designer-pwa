export type NavTab = "create" | "recent" | "credits" | "account";

export type AssetRole =
  | "room"
  | "material"
  | "inspiration"
  | "extra-reference"
  | "output";

export type PlacementPreset =
  | "Main wall"
  | "TV wall"
  | "Bed back wall"
  | "Sofa back wall"
  | "Wardrobe / cabinet"
  | "Other";

export type MaterialCategory =
  | "Wallpaper"
  | "Laminate"
  | "Wall Panel"
  | "Tile"
  | "Paint / Texture"
  | "Stone"
  | "Fabric"
  | "Other";

export type ExtraReferenceLabel =
  | "More room context"
  | "Style reference"
  | "Detail to copy"
  | "Avoid this"
  | "Other";

export interface UploadedImage {
  id: string;
  role: AssetRole;
  name: string;
  previewUrl: string;
  size: number;
  width?: number;
  height?: number;
  label?: ExtraReferenceLabel;
}

export interface MaskStroke {
  id: string;
  points: Array<{ x: number; y: number }>;
}

export interface CreateDraft {
  roomPhotos: UploadedImage[];
  materialPhotos: UploadedImage[];
  inspiration: UploadedImage[];
  extraReferences: UploadedImage[];
  placementPreset: PlacementPreset | "";
  customPlacementNote: string;
  materialCategory: MaterialCategory | "";
  finalNote: string;
  extraReferenceNote: string;
  maskStrokes: MaskStroke[];
}

export interface ValidationIssue {
  field: "roomPhotos" | "materialPhotos" | "placementPreset" | "customPlacementNote" | "extraReferences" | "credits";
  message: string;
}

export interface PreviewVersion {
  id: string;
  versionNumber: number;
  createdAt: string;
  status: "succeeded" | "failed";
  placementPreset: PlacementPreset | "";
  outputUrl?: string;
  failureMessage?: string;
}

export interface PreviewGroup {
  id: string;
  createdAt: string;
  updatedAt: string;
  placementPreset: PlacementPreset | "";
  status: "succeeded" | "failed";
  draftSnapshot: CreateDraft;
  versions: PreviewVersion[];
  deletedAt?: string;
}

export interface CreditLedgerEvent {
  id: string;
  delta: number;
  reason: "trial" | "generation" | "technical_refund" | "manual_recharge";
  balanceAfter: number;
  createdAt: string;
}
