const MAX_DIMENSION_PX = 1600;
const WEBP_QUALITY = 0.82;
const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20 MB przed kompresją

export async function compressImageToWebp(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Wybierz plik graficzny (JPG, PNG, WebP).");
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Wybrane zdjęcie jest zbyt duże (maks. 20 MB).");
  }

  const bitmap = await createImageBitmap(file);

  try {
    const scale = Math.min(
      1,
      MAX_DIMENSION_PX / Math.max(bitmap.width, bitmap.height),
    );
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Przeglądarka nie obsługuje przetwarzania obrazu.");
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", WEBP_QUALITY);
    });

    if (!blob) {
      throw new Error("Nie udało się skompresować zdjęcia.");
    }

    const extension = blob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-");
    const safeName = baseName.length > 0 ? baseName.slice(0, 40) : "car";

    return new File([blob], `${safeName}.${extension}`, {
      type: blob.type || "image/webp",
    });
  } finally {
    bitmap.close();
  }
}
