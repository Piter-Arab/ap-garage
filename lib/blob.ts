import { del } from "@vercel/blob";
import { isPrivateBlobUrl } from "./blob-url";

export async function deleteBlobIfManaged(
  url: string | null | undefined,
): Promise<void> {
  if (!url || !isPrivateBlobUrl(url) || !process.env.BLOB_READ_WRITE_TOKEN) {
    return;
  }

  try {
    await del(url);
  } catch (error: unknown) {
    console.error("Nie udało się usunąć starego pliku z Vercel Blob:", error);
  }
}
