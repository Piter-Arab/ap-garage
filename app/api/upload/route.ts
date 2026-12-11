import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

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

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const user = await getCurrentUser();
        if (!user) {
          throw new Error("Musisz być zalogowany, aby dodać zdjęcie.");
        }

        if (!pathname.startsWith(`cars/${user.id}/`)) {
          throw new Error("Nieprawidłowa ścieżka pliku.");
        }

        return {
          allowedContentTypes: [
            "image/webp",
            "image/jpeg",
            "image/png",
            "image/avif",
          ],
          maximumSizeInBytes: 4 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // Adres imageUrl zapisujemy w bazie podczas zatwierdzenia Server Action.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Nie udało się przesłać pliku.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
