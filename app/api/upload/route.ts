import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB (poniżej limitu 4.5 MB na Vercel)

const ALLOWED_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
]);

export async function POST(request: Request): Promise<NextResponse> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        error:
          "Brak konfiguracji BLOB_READ_WRITE_TOKEN w .env.local — dodaj token Vercel Blob, aby przesyłać zdjęcia.",
      },
      { status: 503 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Musisz być zalogowany, aby dodać zdjęcie." },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Nie przesłano pliku ze zdjęciem." },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Skompresowane zdjęcie przekracza limit 4 MB." },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Nieobsługiwany format obrazu (dozwolone: WebP, JPG, PNG)." },
        { status: 400 },
      );
    }

    const safeName =
      file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 60) || "car.webp";

    const blob = await put(`cars/${user.id}/${safeName}`, file, {
      access: "private",
      addRandomSuffix: true,
    });

    return NextResponse.json({ url: blob.url, pathname: blob.pathname });
  } catch (error: unknown) {
    console.error("Błąd uploadu do Vercel Blob:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Nie udało się przesłać zdjęcia do Vercel Blob.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
