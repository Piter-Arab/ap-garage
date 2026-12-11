"use client";

import { ArrowUpDown, Check, Pencil, Plus } from "lucide-react";
import { formatPln } from "@/lib/format";
import {
  type CarCategoryItem,
  type CarTaskItem,
  sortTasks,
  TASK_PRIORITY_MAP,
  TASK_SORT_OPTIONS,
  type TaskSortOption,
} from "@/lib/tasks";

interface CategoryTaskListProps {
  category: CarCategoryItem;
  tasks: readonly CarTaskItem[];
  sortBy: TaskSortOption;
  isOwner: boolean;
  onSortChange: (nextSort: TaskSortOption) => void;
  onToggleTask: (taskId: string, nextDone: boolean) => void;
  onEditTask: (task: CarTaskItem) => void;
  onQuickAddInCategory: (categoryId: string) => void;
}

export function CategoryTaskList({
  category,
  tasks,
  sortBy,
  isOwner,
  onSortChange,
  onToggleTask,
  onEditTask,
  onQuickAddInCategory,
}: CategoryTaskListProps) {
  const sortedTasks = sortTasks(tasks, sortBy);
  const doneCount = tasks.filter((item) => item.isDone).length;
  const totalGrosze = tasks.reduce((sum, item) => sum + item.priceGrosze, 0);
  const spentGrosze = tasks
    .filter((item) => item.isDone)
    .reduce((sum, item) => sum + item.priceGrosze, 0);

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-subtle bg-elevated">
      <header className="space-y-3 border-b border-subtle bg-surface/70 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: category.color }}
            />
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-primary">
                {category.name}
              </h2>
              <p className="font-mono text-xs text-muted">
                {doneCount}/{tasks.length} zrobione
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-mono text-sm font-semibold text-primary">
              {formatPln(totalGrosze)}
            </p>
            {spentGrosze > 0 ? (
              <p className="font-mono text-[11px] text-priority-chill">
                wydane: {formatPln(spentGrosze)}
              </p>
            ) : (
              <p className="text-[11px] text-muted">suma kategorii</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="relative flex-1">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <label htmlFor={`sort-${category.id}`} className="sr-only">
              Sortuj kategorię {category.name}
            </label>
            <select
              id={`sort-${category.id}`}
              value={sortBy}
              onChange={(event) =>
                onSortChange(event.target.value as TaskSortOption)
              }
              className="h-10 w-full rounded-xl border border-subtle bg-elevated pl-8 pr-3 text-xs text-secondary focus:border-strong focus:text-primary focus:outline-none"
            >
              {TASK_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sortuj: {option.label}
                </option>
              ))}
            </select>
          </div>

          {isOwner ? (
            <button
              type="button"
              aria-label={`Dodaj pozycję w kategorii ${category.name}`}
              onClick={() => onQuickAddInCategory(category.id)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-subtle bg-elevated text-secondary transition-colors hover:border-strong hover:bg-hover hover:text-primary"
            >
              <Plus className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </header>

      {sortedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <p className="text-sm font-medium text-secondary">
            Brak pozycji w {category.name}
          </p>
          {isOwner ? (
            <button
              type="button"
              onClick={() => onQuickAddInCategory(category.id)}
              className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl border border-subtle bg-surface px-3.5 text-xs font-medium text-primary transition-colors hover:border-strong hover:bg-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Dodaj pierwszą pozycję
            </button>
          ) : (
            <p className="mt-1 text-xs text-muted">Lista jest pusta.</p>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-subtle">
          {sortedTasks.map((task) => {
            const priorityMeta = TASK_PRIORITY_MAP[task.priority];

            return (
              <li
                key={task.id}
                className={`flex items-start gap-2.5 p-3.5 transition-colors ${
                  task.isDone ? "bg-surface/40" : "hover:bg-surface/40"
                }`}
              >
                {isOwner ? (
                  <button
                    type="button"
                    aria-label={
                      task.isDone
                        ? `Oznacz „${task.title}” jako do zrobienia`
                        : `Oznacz „${task.title}” jako zrobione`
                    }
                    aria-pressed={task.isDone}
                    onClick={() => onToggleTask(task.id, !task.isDone)}
                    className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-hover"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        task.isDone
                          ? "border-priority-chill bg-priority-chill text-black"
                          : "border-strong bg-surface"
                      }`}
                    >
                      {task.isDone ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                ) : (
                  <span
                    title={task.isDone ? "Zrobione" : "Do zrobienia"}
                    className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-strong bg-surface"
                  >
                    <span className="sr-only">
                      {task.isDone ? "Zrobione" : "Do zrobienia"}
                    </span>
                    {task.isDone ? (
                      <Check className="h-3.5 w-3.5 text-priority-chill" />
                    ) : null}
                  </span>
                )}

                <div className="min-w-0 flex-1 space-y-1.5 pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`break-words text-sm font-medium leading-snug ${
                        task.isDone ? "text-muted line-through" : "text-primary"
                      }`}
                    >
                      {task.title}
                    </p>
                    <span
                      className={`shrink-0 font-mono text-sm font-semibold ${
                        task.isDone ? "text-muted" : "text-primary"
                      }`}
                    >
                      {formatPln(task.priceGrosze)}
                    </span>
                  </div>

                  {task.notes ? (
                    <p className="whitespace-pre-line break-words text-xs leading-relaxed text-secondary">
                      {task.notes}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        task.isDone
                          ? "border-subtle bg-surface text-muted"
                          : priorityMeta.badgeClass
                      }`}
                    >
                      {priorityMeta.label}
                    </span>
                  </div>
                </div>

                {isOwner ? (
                  <button
                    type="button"
                    aria-label={`Edytuj pozycję ${task.title}`}
                    onClick={() => onEditTask(task)}
                    className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-secondary transition-colors hover:bg-hover hover:text-primary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
