import { defaultShareMessage } from "./constants";

export async function sharePreview(outputUrl: string) {
  const response = await fetch(outputUrl);
  const blob = await response.blob();
  const file = new File([blob], "designer-preview.jpg", { type: blob.type || "image/jpeg" });
  const canShareFile = typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

  if (typeof navigator.share === "function" && canShareFile) {
    await navigator.share({
      files: [file],
      text: defaultShareMessage,
      title: "Room preview",
    });
    return "native";
  }

  await navigator.clipboard?.writeText(defaultShareMessage).catch(() => undefined);
  return "fallback";
}

export function openWhatsAppFallback() {
  window.open(`https://wa.me/?text=${encodeURIComponent(defaultShareMessage)}`, "_blank", "noopener,noreferrer");
}
