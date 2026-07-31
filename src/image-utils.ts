import type { AssetRole, PlacementPreset, UploadedImage } from "./types";

const maxImageEdge = 1800;
const jpegQuality = 0.88;
const maxUploadBytes = 10 * 1024 * 1024;
const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function makeId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function imageFileToAsset(file: File, role: AssetRole): Promise<UploadedImage> {
  if (!acceptedTypes.has(file.type)) {
    throw new Error("Use a JPG, PNG, or WebP image.");
  }

  if (file.size > maxUploadBytes) {
    throw new Error("The image is above 10 MB. Choose a smaller photo.");
  }

  const bitmap = await createImageBitmap(file);
  if (bitmap.width < 480 || bitmap.height < 480) {
    bitmap.close();
    throw new Error("This photo is too small. Use a clearer image.");
  }

  const scale = Math.min(1, maxImageEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  if (!context) {
    bitmap.close();
    throw new Error("This browser could not process the image.");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (output) => (output ? resolve(output) : reject(new Error("Image compression failed."))),
      "image/jpeg",
      jpegQuality,
    );
  });

  return {
    id: makeId(role),
    role,
    name: file.name,
    previewUrl: URL.createObjectURL(blob),
    blob,
    size: blob.size,
    width,
    height,
  };
}

export function releaseImage(image: UploadedImage | null) {
  if (image?.previewUrl.startsWith("blob:")) {
    URL.revokeObjectURL(image.previewUrl);
  }
}

export async function createMockPreview(
  roomUrl: string,
  materialUrl: string,
  placement: PlacementPreset,
): Promise<string> {
  const [room, material] = await Promise.all([loadImage(roomUrl), loadImage(materialUrl)]);
  const width = Math.min(1400, room.naturalWidth);
  const height = Math.round((width / room.naturalWidth) * room.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("This browser could not create the demo preview.");
  }

  context.drawImage(room, 0, 0, width, height);
  const region = placementRegion(placement);
  const x = width * region.x;
  const y = height * region.y;
  const regionWidth = width * region.width;
  const regionHeight = height * region.height;

  context.save();
  context.beginPath();
  context.roundRect(x, y, regionWidth, regionHeight, Math.max(8, width * 0.01));
  context.clip();
  context.globalAlpha = 0.58;
  context.globalCompositeOperation = "multiply";

  const tileWidth = Math.max(90, regionWidth / 3.2);
  const tileHeight = tileWidth * (material.naturalHeight / material.naturalWidth);
  for (let tileY = y; tileY < y + regionHeight; tileY += tileHeight) {
    for (let tileX = x; tileX < x + regionWidth; tileX += tileWidth) {
      context.drawImage(material, tileX, tileY, tileWidth, tileHeight);
    }
  }

  context.restore();
  return canvas.toDataURL("image/jpeg", 0.92);
}

export async function downloadImage(url: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

function placementRegion(placement: PlacementPreset) {
  switch (placement) {
    case "TV wall":
      return { x: 0.2, y: 0.12, width: 0.6, height: 0.52 };
    case "Bed back wall":
    case "Sofa back wall":
      return { x: 0.08, y: 0.08, width: 0.84, height: 0.54 };
    case "Wardrobe / cabinet":
      return { x: 0.58, y: 0.12, width: 0.32, height: 0.68 };
    case "Ceiling":
      return { x: 0.1, y: 0.04, width: 0.8, height: 0.3 };
    default:
      return { x: 0.08, y: 0.08, width: 0.84, height: 0.58 };
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The selected image could not be loaded."));
    image.src = url;
  });
}
