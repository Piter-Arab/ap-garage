"use client";

import { BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CarFinanceSummary, CategoryFinanceSummary } from "@/lib/finance";
import { formatCompactPln, formatPln } from "@/lib/format";
import { TASK_PRIORITY_MAP } from "@/lib/tasks";

interface CarFinanceChartsProps {
  summary: CarFinanceSummary;
}

interface DonutDataPoint extends CategoryFinanceSummary {
  fill: string;
}

interface BarDataPoint {
  categoryId: string;
  name: string;
  color: string;
  spentGrosze: number;
  remainingGrosze: number;
  totalGrosze: number;
}

interface DonutTooltipProps {
  active?: boolean;
  payload?: readonly { payload?: DonutDataPoint }[];
}

interface BarTooltipProps {
  active?: boolean;
  payload?: readonly { payload?: BarDataPoint }[];
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function DonutTooltip({ active, payload }: DonutTooltipProps) {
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
      <p className="mt-1.5 font-mono text-sm font-semibold text-primary">
        {formatPln(item.totalGrosze)}{" "}
        <span className="text-xs font-normal text-secondary">
          ({item.sharePercent}%)
        </span>
      </p>
      <p className="mt-0.5 text-[11px] text-muted">
        Wydane: {formatPln(item.spentGrosze)} · {item.doneCount}/
        {item.taskCount} poz.
      </p>
    </div>
  );
}

function SpentVsPlannedTooltip({ active, payload }: BarTooltipProps) {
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
      <div className="mt-2 space-y-1 font-mono">
        <p className="flex items-center justify-between gap-4 text-priority-chill">
          <span>Wydane</span>
          <span>{formatPln(item.spentGrosze)}</span>
        </p>
        <p className="flex items-center justify-between gap-4 text-secondary">
          <span>Planowane</span>
          <span>{formatPln(item.remainingGrosze)}</span>
        </p>
        <p className="flex items-center justify-between gap-4 border-t border-subtle pt-1 font-semibold text-primary">
          <span>Razem</span>
          <span>{formatPln(item.totalGrosze)}</span>
        </p>
      </div>
    </div>
  );
}

export function CarFinanceCharts({ summary }: CarFinanceChartsProps) {
  const isClient = useIsClient();

  const donutData: DonutDataPoint[] = summary.byCategory
    .filter((item) => item.totalGrosze > 0)
    .map((item) => ({
      ...item,
      fill: item.color,
    }));

  const barData: BarDataPoint[] = summary.byCategory.map((item) => ({
    categoryId: item.categoryId,
    name: item.name,
    color: item.color,
    spentGrosze: item.spentGrosze,
    remainingGrosze: item.remainingGrosze,
    totalGrosze: item.totalGrosze,
  }));

  const barChartHeight = Math.max(210, barData.length * 54 + 36);

  if (summary.totalGrosze <= 0) {
    return (
      <section
        id="finanse"
        className="scroll-mt-20 rounded-2xl border border-dashed border-subtle bg-surface/50 px-6 py-10 text-center"
      >
        <PieChartIcon className="mx-auto h-7 w-7 text-muted" />
        <h2 className="mt-3 text-base font-semibold text-primary">
          Podsumowanie finansów i wykresy
        </h2>
        <p className="mt-1 text-sm text-secondary">
          Dodaj ceny przy zadaniach, aby zobaczyć podział kosztów na kategorie i
          postęp budżetu.
        </p>
      </section>
    );
  }

  return (
    <section id="finanse" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-primary sm:text-lg">
            Finanse i wykresy
          </h2>
          <p className="text-xs text-secondary">
            Realizacja budżetu:{" "}
            <span className="font-mono font-semibold text-priority-chill">
              {summary.completionPercent}%
            </span>{" "}
            ({formatPln(summary.spentGrosze)} z {formatPln(summary.totalGrosze)}
            )
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Wykres 1: Udział kategorii (Donut) */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-subtle bg-elevated p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-primary">
                Podział kosztów według kategorii
              </h3>
              <p className="text-xs text-muted">
                Udział procentowy i kwotowy w całym budżecie auta
              </p>
            </div>
            <PieChartIcon className="h-4 w-4 shrink-0 text-muted" />
          </div>

          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="relative h-56 w-full min-w-0">
              {isClient ? (
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="totalGrosze"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="62%"
                      outerRadius="86%"
                      paddingAngle={donutData.length > 1 ? 3 : 0}
                      stroke="var(--bg-elevated)"
                      strokeWidth={2}
                    />
                    <Tooltip content={<DonutTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-xl bg-surface" />
              )}

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] uppercase tracking-wider text-muted">
                  Razem
                </span>
                <span className="mt-0.5 font-mono text-sm font-semibold text-primary">
                  {formatPln(summary.totalGrosze)}
                </span>
              </div>
            </div>

            <ul className="space-y-2">
              {summary.byCategory.map((category) => (
                <li
                  key={category.categoryId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-subtle bg-surface px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="truncate font-medium text-primary">
                      {category.name}
                    </span>
                  </div>
                  <div className="shrink-0 text-right font-mono">
                    <span className="font-semibold text-primary">
                      {formatPln(category.totalGrosze)}
                    </span>
                    <span className="ml-1.5 text-[11px] text-muted">
                      {category.sharePercent}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Wykres 2: Wydane vs Planowane per kategoria */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-subtle bg-elevated p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-primary">
                Wydane vs Planowane
              </h3>
              <p className="text-xs text-muted">
                Postęp finansowy w rozbiciu na aktywne kategorie
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-priority-chill" />
                Wydane
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-xs"
                  style={{ backgroundColor: "var(--border-strong)" }}
                />
                Planowane
              </span>
              <BarChart3 className="hidden h-4 w-4 text-muted sm:block" />
            </div>
          </div>

          <div
            className="w-full min-w-0"
            style={{ height: `${barChartHeight}px` }}
          >
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={barData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                  barSize={18}
                >
                  <CartesianGrid
                    horizontal={false}
                    stroke="var(--border-subtle)"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(value: number) => formatCompactPln(value)}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={96}
                    tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
                    content={<SpentVsPlannedTooltip />}
                  />
                  <Bar
                    dataKey="spentGrosze"
                    stackId="budget"
                    fill="var(--priority-chill)"
                    radius={[4, 0, 0, 4]}
                  />
                  <Bar
                    dataKey="remainingGrosze"
                    stackId="budget"
                    fill="var(--border-strong)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-surface" />
            )}
          </div>
        </article>
      </div>

      {/* Zestawienie kosztów wg priorytetów */}
      <article className="rounded-2xl border border-subtle bg-elevated p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-primary">
            Budżet według priorytetów
          </h3>
          <span className="text-xs text-muted">
            Otwarte do wydania vs zrealizowane
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {summary.byPriority.map((item) => {
            const meta = TASK_PRIORITY_MAP[item.priority];
            const progress =
              item.totalGrosze > 0
                ? Math.round((item.spentGrosze / item.totalGrosze) * 100)
                : 0;

            return (
              <div
                key={item.priority}
                className="space-y-2.5 rounded-xl border border-subtle bg-surface p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {item.openCount} otw. / {item.doneCount} zrob.
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-muted">Do wydania</p>
                    <p className="font-mono text-sm font-semibold text-primary">
                      {formatPln(item.openGrosze)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-muted">Razem</p>
                    <p className="font-mono text-xs text-secondary">
                      {formatPln(item.totalGrosze)}
                    </p>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full rounded-full bg-priority-chill transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
