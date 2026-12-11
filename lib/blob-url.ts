const CAR_BLOB_PATHNAME_REGEX =
  /^cars\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-zA-Z0-9._-]+$/;

export function isValidCarBlobPathname(pathname: string): boolean {
  return !pathname.includes("..") && CAR_BLOB_PATHNAME_REGEX.test(pathname);
}

export function isPrivateBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".private.blob.vercel-storage.com") &&
      isValidCarBlobPathname(url.pathname.replace(/^\/+/, ""))
    );
  } catch {
    return false;
  }
}

export function extractCarBlobPathname(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  if (isValidCarBlobPathname(value)) {
    return value;
  }

  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !url.hostname.endsWith(".private.blob.vercel-storage.com")
    ) {
      return null;
    }

    const pathname = url.pathname.replace(/^\/+/, "");
    return isValidCarBlobPathname(pathname) ? pathname : null;
  } catch {
    return null;
  }
}

export function getCarImageSrc(
  imageUrl: string | null | undefined,
): string | null {
  if (!imageUrl) {
    return null;
  }

  if (imageUrl.startsWith("blob:")) {
    return imageUrl;
  }

  const pathname = extractCarBlobPathname(imageUrl);
  if (!pathname) {
    return null;
  }

  return `/api/blob?pathname=${encodeURIComponent(pathname)}`;
}
