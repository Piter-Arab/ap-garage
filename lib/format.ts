const plnFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPln(grosze: number): string {
  return plnFormatter.format(grosze / 100);
}
