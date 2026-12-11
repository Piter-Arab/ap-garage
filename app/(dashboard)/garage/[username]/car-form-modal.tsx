"use client";

import { AlertCircle, Camera, ImageOff, Loader2, Save, X } from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { getCarImageSrc } from "@/lib/blob-url";
import { compressImageToWebp } from "@/lib/image-compress";
import { createCarAction, updateCarAction } from "../actions";

export interface EditableCar {
  id: string;
  name: string;
  year: number | null;
  notes: string | null;
  imageUrl: string | null;
}

interface CarFormModalProps {
  userId: string;
  car?: EditableCar;
  onClose: () => void;
}

interface UploadApiResponse {
  url?: string;
  error?: string;
}

export function CarFormModal({ userId, car, onClose }: CarFormModalProps) {
  const isEditing = Boolean(car);

  const [name, setName] = useState(car?.name ?? "");
  const [yearInput, setYearInput] = useState(car?.year ? String(car.year) : "");
  const [notes, setNotes] = useState(car?.notes ?? "");
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(
    car?.imageUrl ?? null,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedBlobUrl, setUploadedBlobUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    getCarImageSrc(car?.imageUrl),
  );
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setSelectedFile(file);
    setUploadedBlobUrl(null);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setSelectedFile(null);
    setUploadedBlobUrl(null);
    setExistingImageUrl(null);
    setPreviewUrl(null);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedYear = yearInput.trim();
    const parsedYear = trimmedYear.length > 0 ? Number(trimmedYear) : null;
    if (
      parsedYear !== null &&
      (!Number.isInteger(parsedYear) || parsedYear < 1900)
    ) {
      setError("Podaj poprawny rocznik (np. 2004).");
      return;
    }

    setIsSubmitting(true);

    try {
      let finalImageUrl: string | null = existingImageUrl;

      if (selectedFile) {
        if (uploadedBlobUrl) {
          finalImageUrl = uploadedBlobUrl;
        } else {
          setStatusLabel("Kompresowanie zdjęcia...");
          const compressed = await compressImageToWebp(selectedFile);

          setStatusLabel("Przesyłanie zdjęcia...");
          const formData = new FormData();
          formData.append("file", compressed);
          formData.append("userId", userId);

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          const data = (await response
            .json()
            .catch(() => ({}))) as UploadApiResponse;

          if (!response.ok || !data.url) {
            throw new Error(
              data.error ??
                `Błąd przesyłania zdjęcia (HTTP ${response.status}).`,
            );
          }

          finalImageUrl = data.url;
          setUploadedBlobUrl(data.url);
        }
      }

      setStatusLabel("Zapisywanie auta...");
      const result = car
        ? await updateCarAction({
            carId: car.id,
            name,
            year: parsedYear,
            notes,
            imageUrl: finalImageUrl,
          })
        : await createCarAction({
            name,
            year: parsedYear,
            notes,
            imageUrl: finalImageUrl,
          });

      if (result.error) {
        setError(result.error);
        setStatusLabel(null);
        setIsSubmitting(false);
        return;
      }

      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Wystąpił błąd podczas zapisywania auta.",
      );
      setStatusLabel(null);
      setIsSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="car-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Zamknij okno"
        disabled={isSubmitting}
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
      />

      <div className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-subtle bg-elevated p-5 sm:max-w-lg sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2
              id="car-modal-title"
              className="text-lg font-semibold text-primary"
            >
              {isEditing ? "Edytuj auto" : "Kolejna Fura"}
            </h2>
            <p className="text-xs text-secondary">
              {isEditing
                ? "Zaktualizuj dane lub zdjęcie swojego projektu."
                : "Dodaj samochód do swojego garażu."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Zamknij"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary transition-colors hover:border-strong hover:text-primary disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-medium uppercase tracking-wider text-secondary">
              Zdjęcie (opcjonalne)
            </span>

            {previewUrl ? (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-subtle bg-surface">
                <Image
                  src={previewUrl}
                  alt="Podgląd zdjęcia auta"
                  fill
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleRemoveImage}
                  className="absolute right-2.5 top-2.5 inline-flex h-10 items-center gap-1.5 rounded-xl border border-strong bg-primary/85 px-3 text-xs font-medium text-primary backdrop-blur-sm transition-colors hover:bg-priority-urgent hover:text-white disabled:opacity-50"
                >
                  <ImageOff className="h-3.5 w-3.5" />
                  Usuń fotkę
                </button>
              </div>
            ) : (
              <label
                htmlFor="car-photo-input"
                className="flex aspect-[16/9] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-strong bg-surface text-center transition-colors hover:bg-hover"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-subtle bg-elevated text-secondary">
                  <Camera className="h-5 w-5" />
                </span>
                <div className="px-4">
                  <p className="text-sm font-medium text-primary">
                    Wybierz lub zrób zdjęcie
                  </p>
                  <p className="text-xs text-muted">
                    Automatyczna kompresja do WebP przed wysyłką
                  </p>
                </div>
              </label>
            )}

            <input
              id="car-photo-input"
              type="file"
              accept="image/*"
              disabled={isSubmitting}
              onChange={handleFileChange}
              className="sr-only"
            />

            {previewUrl ? (
              <label
                htmlFor="car-photo-input"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-subtle bg-surface px-3.5 text-xs font-medium text-secondary transition-colors hover:border-strong hover:text-primary"
              >
                <Camera className="h-3.5 w-3.5" />
                Zmień zdjęcie
              </label>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="car-name"
                className="block text-xs font-medium uppercase tracking-wider text-secondary"
              >
                Nazwa / Model
              </label>
              <input
                id="car-name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                disabled={isSubmitting}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="np. Honda Accord VII Tourer"
                className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="car-year"
                className="block text-xs font-medium uppercase tracking-wider text-secondary"
              >
                Rocznik
              </label>
              <input
                id="car-year"
                name="year"
                type="number"
                inputMode="numeric"
                min={1900}
                max={2030}
                disabled={isSubmitting}
                value={yearInput}
                onChange={(event) => setYearInput(event.target.value)}
                placeholder="2004"
                className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 font-mono text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="car-notes"
              className="block text-xs font-medium uppercase tracking-wider text-secondary"
            >
              Notatki (opcjonalne)
            </label>
            <textarea
              id="car-notes"
              name="notes"
              rows={3}
              maxLength={500}
              disabled={isSubmitting}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="np. 2.0 K20A6, lakier B502P, cele na sezon..."
              className="w-full resize-none rounded-xl border border-subtle bg-surface px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-priority-urgent/30 bg-priority-urgent/10 px-3.5 py-2.5 text-sm text-priority-urgent"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="h-11 rounded-xl border border-subtle bg-surface px-4 text-sm font-medium text-secondary transition-colors hover:border-strong hover:text-primary disabled:opacity-50"
            >
              Anuluj
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {statusLabel ?? "Zapisywanie..."}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? "Zapisz zmiany" : "Dodaj do garażu"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
