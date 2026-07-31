export async function sharePreview(outputUrl: string, message: string, title: string) {
  const response = await fetch(outputUrl);
  const blob = await response.blob();
  const file = new File([blob], "designer-preview.jpg", { type: blob.type || "image/jpeg" });
  const canShareFile = typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

  if (typeof navigator.share === "function" && canShareFile) {
    await navigator.share({
      files: [file],
      text: message,
      title,
    });
    return "native";
  }

  await navigator.clipboard?.writeText(message).catch(() => undefined);
  return "fallback";
}

export function openWhatsAppFallback(message: string) {
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}
