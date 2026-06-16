import type { AssetRole, UploadedImage } from "./types";

const maxImageEdge = 1800;
const jpegQuality = 0.86;
const maxUploadBytes = 10 * 1024 * 1024;

export function makeId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function imageFileToAsset(file: File, role: AssetRole): Promise<UploadedImage> {
  if (file.size > maxUploadBytes) {
    throw new Error("Image is above 10MB. Use a smaller image.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxImageEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process image.");

  ctx.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((output) => (output ? resolve(output) : reject(new Error("Image compression failed."))), "image/jpeg", jpegQuality);
  });

  return {
    id: makeId(role),
    role,
    name: file.name,
    previewUrl: URL.createObjectURL(blob),
    size: blob.size,
    width,
    height,
  };
}

export async function createMockPreview(roomUrl: string, materialUrl: string, placement: string): Promise<string> {
  const [room, material] = await Promise.all([loadImage(roomUrl), loadImage(materialUrl)]);
  const width = Math.min(1200, room.naturalWidth);
  const height = Math.round((width / room.naturalWidth) * room.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create mock preview.");

  ctx.drawImage(room, 0, 0, width, height);
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.drawImage(material, width * 0.08, height * 0.1, width * 0.84, height * 0.52);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#16a34a";
  ctx.fillRect(width * 0.08, height * 0.1, width * 0.84, height * 0.52);
  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  roundRect(ctx, 18, height - 72, Math.min(430, width - 36), 52, 14);
  ctx.fill();
  ctx.fillStyle = "#14532d";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText("Designer mock preview", 36, height - 42);
  ctx.fillStyle = "#4b5563";
  ctx.font = "500 15px system-ui, sans-serif";
  ctx.fillText(`Placement: ${placement || "selected wall"}`, 36, height - 20);

  return canvas.toDataURL("image/jpeg", 0.9);
}

export async function downloadImage(url: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image could not load."));
    image.src = url;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

