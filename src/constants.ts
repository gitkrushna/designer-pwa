import type { PlacementPreset } from "./types";

export const placementPresets: PlacementPreset[] = [
  "Main wall",
  "TV wall",
  "Bed back wall",
  "Sofa back wall",
  "Wardrobe / cabinet",
  "Ceiling",
];

export const defaultConfig = {
  mode: "mock",
  pinRequired: false,
  model: "Demo mode",
} as const;
