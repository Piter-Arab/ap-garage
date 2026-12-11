import { del } from "@vercel/blob";

export function isVercelBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function deleteBlobIfManaged(
  url: string | null | undefined,
): Promise<void> {
  if (!url || !isVercelBlobUrl(url) || !process.env.BLOB_READ_WRITE_TOKEN) {
    return;
  }

  try {
    await del(url);
  } catch (error: unknown) {
    console.error("Nie udało się usunąć starego pliku z Vercel Blob:", error);
  }
}
