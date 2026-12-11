import { get } from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isValidCarBlobPathname } from "@/lib/blob-url";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const pathname = request.nextUrl.searchParams.get("pathname");
  if (!pathname || !isValidCarBlobPathname(pathname)) {
    return new NextResponse("Invalid pathname", { status: 400 });
  }

  try {
    const ifNoneMatch = request.headers.get("if-none-match") ?? undefined;
    const result = await get(pathname, {
      access: "private",
      ifNoneMatch,
    });

    if (!result) {
      return new NextResponse("Not found", { status: 404 });
    }

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: result.blob.etag,
          "Cache-Control": "private, no-cache",
        },
      });
    }

    if (result.statusCode !== 200 || !result.stream) {
      return new NextResponse("Not found", { status: 404 });
    }

    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type": result.blob.contentType,
        ETag: result.blob.etag,
        "Cache-Control": "private, no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error: unknown) {
    console.error("Błąd pobierania pliku z Vercel Blob:", error);
    return new NextResponse("Failed to fetch blob", { status: 500 });
  }
}
