const MAX_PRICE_GROSZE = 500_000_000; // 5 000 000 zł (bezpieczne dla int4 w PostgreSQL)

const plnFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const compactPlnFormatter = new Intl.NumberFormat("pl-PL", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatPln(grosze: number): string {
  return plnFormatter.format(grosze / 100);
}

export function formatCompactPln(grosze: number): string {
  const pln = grosze / 100;
  if (pln < 1000) {
    return `${Math.round(pln)} zł`;
  }
  return `${compactPlnFormatter.format(pln)} zł`;
}

export function parsePlnToGrosze(raw: string): number | null {
  const normalized = raw.trim().replace(/\s+/g, "").replace(",", ".");
  if (normalized.length === 0) {
    return 0;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const [wholePart, decimalPart = ""] = normalized.split(".");
  const whole = Number(wholePart);
  const fraction = Number(decimalPart.padEnd(2, "0"));
  const totalGrosze = whole * 100 + fraction;

  if (!Number.isSafeInteger(totalGrosze) || totalGrosze > MAX_PRICE_GROSZE) {
    return null;
  }

  return totalGrosze;
}

export function groszeToInputValue(grosze: number): string {
  if (grosze <= 0) {
    return "";
  }
  const whole = Math.floor(grosze / 100);
  const remainder = grosze % 100;
  if (remainder === 0) {
    return String(whole);
  }
  return `${whole}.${String(remainder).padStart(2, "0")}`;
}
