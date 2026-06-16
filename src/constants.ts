import type { ExtraReferenceLabel, MaterialCategory, PlacementPreset } from "./types";

export const placementPresets: PlacementPreset[] = [
  "Main wall",
  "TV wall",
  "Bed back wall",
  "Sofa back wall",
  "Wardrobe / cabinet",
  "Other",
];

export const morePlacementIdeas = ["Kitchen cabinet", "Ceiling", "Mandir wall", "Entrance wall", "Full room mood"];

export const materialCategories: MaterialCategory[] = [
  "Wallpaper",
  "Laminate",
  "Wall Panel",
  "Tile",
  "Paint / Texture",
  "Stone",
  "Fabric",
  "Other",
];

export const extraReferenceLabels: ExtraReferenceLabel[] = [
  "More room context",
  "Style reference",
  "Detail to copy",
  "Avoid this",
  "Other",
];

export const loadingLines = [
  "Reading room photo",
  "Finding selected wall",
  "Matching material scale",
  "Preserving furniture",
  "Checking lighting",
  "Making preview realistic",
  "Preparing customer preview",
  "Almost ready",
];

export const defaultShareMessage =
  "Here is your room preview created with Designer. Please check and tell us your preferred option.\n\nCreated by Designer";

export const rechargePackages = [
  { amount: 250, credits: 15, label: "Starter top-up" },
  { amount: 500, credits: 32, label: "Popular" },
  { amount: 1000, credits: 70, label: "Best value" },
];

