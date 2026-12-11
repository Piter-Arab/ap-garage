const TARGET_MAX_BYTES = 1.8 * 1024 * 1024; // 1.8 MB (bezpieczny zapas poniżej 4.5 MB na Vercel)
const HARD_MAX_BYTES = 3.5 * 1024 * 1024;
const MAX_INPUT_BYTES = 25 * 1024 * 1024;

type OutputMimeType = "image/webp" | "image/jpeg";

const ENCODE_ATTEMPTS: readonly { maxDimension: number; quality: number }[] = [
  { maxDimension: 1600, quality: 0.82 },
  { maxDimension: 1600, quality: 0.68 },
  { maxDimension: 1200, quality: 0.65 },
  { maxDimension: 960, quality: 0.55 },
];

function supportsWebpEncoding(): boolean {
  const testCanvas = document.createElement("canvas");
  testCanvas.width = 1;
  testCanvas.height = 1;
  return testCanvas.toDataURL("image/webp").startsWith("data:image/webp");
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: OutputMimeType,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality);
  });
}

function renderScaledCanvas(
  bitmap: ImageBitmap,
  maxDimension: number,
): HTMLCanvasElement {
  const scale = Math.min(
    1,
    maxDimension / Math.max(bitmap.width, bitmap.height),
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
  return canvas;
}

export async function compressImageToWebp(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Wybierz plik graficzny (JPG, PNG, WebP, HEIC).");
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Wybrane zdjęcie jest zbyt duże (maks. 25 MB).");
  }

  const preferredMime: OutputMimeType = supportsWebpEncoding()
    ? "image/webp"
    : "image/jpeg";

  const bitmap = await createImageBitmap(file);

  try {
    let bestBlob: Blob | null = null;
    let outputMime: OutputMimeType = preferredMime;

    for (const attempt of ENCODE_ATTEMPTS) {
      const canvas = renderScaledCanvas(bitmap, attempt.maxDimension);
      let blob = await canvasToBlob(canvas, outputMime, attempt.quality);

      // Dodatkowe zabezpieczenie: jeśli przeglądarka mimo wszystko zwróciła PNG, wymuś JPEG
      if (blob && blob.type !== outputMime) {
        outputMime = "image/jpeg";
        blob = await canvasToBlob(canvas, "image/jpeg", attempt.quality);
      }

      if (!blob) {
        continue;
      }

      bestBlob = blob;
      if (blob.size <= TARGET_MAX_BYTES) {
        break;
      }
    }

    if (!bestBlob) {
      throw new Error("Nie udało się skompresować zdjęcia.");
    }

    if (bestBlob.size > HARD_MAX_BYTES) {
      const sizeMb = (bestBlob.size / (1024 * 1024)).toFixed(1);
      throw new Error(
        `Zdjęcie po kompresji nadal jest za duże (${sizeMb} MB). Wybierz mniejszy plik.`,
      );
    }

    const finalMime: OutputMimeType =
      bestBlob.type === "image/webp" ? "image/webp" : "image/jpeg";
    const extension = finalMime === "image/webp" ? "webp" : "jpg";
    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-");
    const safeName = baseName.length > 0 ? baseName.slice(0, 40) : "car";

    return new File([bestBlob], `${safeName}.${extension}`, {
      type: finalMime,
    });
  } finally {
    bitmap.close();
  }
}
