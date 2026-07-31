import type { PlacementPreset } from "./types";

export const placementPresets: PlacementPreset[] = [
  "Main wall",
  "TV wall",
  "Bed back wall",
  "Sofa back wall",
  "Wardrobe / cabinet",
  "Ceiling",
];

export const loadingLines = [
  "Reading the room",
  "Understanding the placement",
  "Matching the material",
  "Preserving the room",
  "Balancing light and scale",
  "Finishing your preview",
];

export const defaultShareMessage =
  "Here is your room preview created with Designer. Please check and tell us your preferred option.";

export const defaultConfig = {
  mode: "mock",
  pinRequired: false,
  model: "Demo mode",
} as const;
