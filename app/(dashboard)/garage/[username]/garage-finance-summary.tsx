"use client";

import { PieChart as PieChartIcon } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type {
  CategoryFinanceSummary,
  GarageFinanceSummary as GarageFinanceData,
} from "@/lib/finance";
import { formatPln } from "@/lib/format";

interface GarageFinanceSummaryProps {
  summary: GarageFinanceData;
  ownerUsername: string;
}

interface DonutDataPoint extends CategoryFinanceSummary {
  fill: string;
}

interface GarageDonutTooltipProps {
  active?: boolean;
  payload?: readonly { payload?: DonutDataPoint }[];
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function GarageDonutTooltip({ active, payload }: GarageDonutTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-xl border border-strong bg-elevated px-3.5 py-2.5 text-xs shadow-xl shadow-black/50">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="font-semibold text-primary">{item.name}</span>
      </div>
      <p className="mt-1 font-mono text-sm font-semibold text-primary">
        {formatPln(item.totalGrosze)} ({item.sharePercent}%)
      </p>
      <p className="mt-0.5 text-[11px] text-muted">
        Wydane: {formatPln(item.spentGrosze)}
      </p>
    </div>
  );
}

export function GarageFinanceSummary({
  summary,
  ownerUsername,
}: GarageFinanceSummaryProps) {
  const isClient = useIsClient();

  if (summary.totalGrosze <= 0) {
    return null;
  }

  const donutData: DonutDataPoint[] = summary.byCategory
    .filter((item) => item.totalGrosze > 0)
    .map((item) => ({
      ...item,
      fill: item.color,
    }));

  return (
    <section className="space-y-4 rounded-2xl border border-subtle bg-elevated p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-primary">
            Finanse całego garażu
          </h2>
          <p className="text-xs text-secondary">
            Wydano{" "}
            <span className="font-mono font-semibold text-priority-chill">
              {formatPln(summary.spentGrosze)}
            </span>{" "}
            z{" "}
            <span className="font-mono text-primary">
              {formatPln(summary.totalGrosze)}
            </span>{" "}
            ({summary.completionPercent}%)
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-subtle bg-surface px-2.5 py-1 text-secondary">
            Pozostało: {formatPln(summary.remainingGrosze)}
          </span>
          {summary.urgentOpenGrosze > 0 ? (
            <span className="rounded-lg border border-priority-urgent/30 bg-priority-urgent/10 px-2.5 py-1 text-priority-urgent">
              Pali się: {formatPln(summary.urgentOpenGrosze)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-subtle bg-surface p-4 sm:grid-cols-2">
          <div className="relative h-48 w-full min-w-0">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="totalGrosze"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="86%"
                    paddingAngle={donutData.length > 1 ? 3 : 0}
                    stroke="var(--bg-surface)"
                    strokeWidth={2}
                  />
                  <Tooltip content={<GarageDonutTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-elevated" />
            )}

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <PieChartIcon className="h-3.5 w-3.5 text-muted" />
              <span className="mt-1 font-mono text-xs font-semibold text-primary">
                {formatPln(summary.totalGrosze)}
              </span>
            </div>
          </div>

          <ul className="space-y-2">
            {summary.byCategory
              .filter((category) => category.totalGrosze > 0)
              .map((category) => (
                <li
                  key={category.categoryId}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 text-secondary">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="truncate">{category.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-primary">
                    {formatPln(category.totalGrosze)}{" "}
                    <span className="text-muted">
                      ({category.sharePercent}%)
                    </span>
                  </span>
                </li>
              ))}
          </ul>
        </div>

        <div className="space-y-3 rounded-xl border border-subtle bg-surface p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Budżet według aut
            </h3>
            <span className="text-[11px] text-muted">Wydane / Razem</span>
          </div>

          <ul className="space-y-3">
            {summary.byCar.map((car) => {
              const carProgress =
                car.totalGrosze > 0
                  ? Math.round((car.spentGrosze / car.totalGrosze) * 100)
                  : 0;

              return (
                <li key={car.carId} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <Link
                      href={`/garage/${ownerUsername}/car/${car.carId}`}
                      className="truncate font-medium text-primary hover:underline"
                    >
                      {car.name}
                    </Link>
                    <span className="shrink-0 font-mono">
                      <span className="text-priority-chill">
                        {formatPln(car.spentGrosze)}
                      </span>
                      <span className="text-muted">
                        {" "}
                        / {formatPln(car.totalGrosze)}
                      </span>
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full rounded-full bg-priority-chill transition-all"
                      style={{ width: `${carProgress}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
