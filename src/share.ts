import { defaultShareMessage } from "./constants";

export async function sharePreview(outputUrl: string) {
  const blob = await (await fetch(outputUrl)).blob();
  const file = new File([blob], "designer-preview.jpg", { type: blob.type || "image/jpeg" });
  const canShareFile = "canShare" in navigator && navigator.canShare?.({ files: [file] });

  if ("share" in navigator && canShareFile) {
    await navigator.share({
      files: [file],
      text: defaultShareMessage,
      title: "Designer preview",
    });
    return "native";
  }

  await navigator.clipboard?.writeText(defaultShareMessage).catch(() => undefined);
  return "fallback";
}

export function openWhatsAppFallback() {
  window.open(`https://wa.me/?text=${encodeURIComponent(defaultShareMessage)}`, "_blank", "noopener,noreferrer");
}
