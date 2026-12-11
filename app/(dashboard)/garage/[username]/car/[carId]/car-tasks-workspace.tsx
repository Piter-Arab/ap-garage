"use client";

import { AlertCircle, Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import type { CarCategoryItem, CarTaskItem, TaskSortOption } from "@/lib/tasks";
import { toggleTaskAction } from "./actions";
import { CategoryTaskList } from "./category-task-list";
import { QuickAddBar } from "./quick-add-bar";
import { TaskModal } from "./task-modal";

interface CarTasksWorkspaceProps {
  carId: string;
  categories: readonly CarCategoryItem[];
  tasks: readonly CarTaskItem[];
  isOwner: boolean;
}

type ModalState =
  | { mode: "closed" }
  | { mode: "create"; categoryId: string }
  | { mode: "edit"; task: CarTaskItem };

export function CarTasksWorkspace({
  carId,
  categories,
  tasks,
  isOwner,
}: CarTasksWorkspaceProps) {
  const [selectedMobileCategoryId, setSelectedMobileCategoryId] = useState(
    categories[0]?.id ?? "",
  );
  const [sortByCategory, setSortByCategory] = useState<
    Record<string, TaskSortOption>
  >({});
  const [modalState, setModalState] = useState<ModalState>({ mode: "closed" });
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [, startToggleTransition] = useTransition();

  const [optimisticTasks, applyOptimisticToggle] = useOptimistic(
    tasks,
    (
      currentTasks: readonly CarTaskItem[],
      update: { taskId: string; isDone: boolean },
    ) =>
      currentTasks.map((item) =>
        item.id === update.taskId ? { ...item, isDone: update.isDone } : item,
      ),
  );

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-subtle bg-elevated p-6 text-center text-sm text-secondary">
        Brak zdefiniowanych kategorii. Administrator musi dodać przynajmniej
        jedną kategorię.
      </div>
    );
  }

  const activeMobileCategory =
    categories.find((cat) => cat.id === selectedMobileCategoryId) ??
    categories[0];

  function getTasksForCategory(categoryId: string): CarTaskItem[] {
    return optimisticTasks.filter((task) => task.categoryId === categoryId);
  }

  function getSortForCategory(categoryId: string): TaskSortOption {
    return sortByCategory[categoryId] ?? "priority";
  }

  function handleSortChange(categoryId: string, nextSort: TaskSortOption) {
    setSortByCategory((prev) => ({ ...prev, [categoryId]: nextSort }));
  }

  function handleToggleTask(taskId: string, nextDone: boolean) {
    setToggleError(null);
    startToggleTransition(async () => {
      applyOptimisticToggle({ taskId, isDone: nextDone });
      const result = await toggleTaskAction(taskId, nextDone);
      if (result.error) {
        setToggleError(result.error);
      }
    });
  }

  return (
    <div className="space-y-4 pb-16 md:pb-0">
      {isOwner ? <QuickAddBar carId={carId} categories={categories} /> : null}

      {toggleError ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-priority-urgent/30 bg-priority-urgent/10 px-3.5 py-2.5 text-sm text-priority-urgent"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{toggleError}</span>
        </div>
      ) : null}

      {/* Mobile: zakładki kategorii + aktywna lista */}
      <div className="space-y-3 md:hidden">
        <div
          role="tablist"
          aria-label="Kategorie modyfikacji"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {categories.map((category) => {
            const categoryTasks = getTasksForCategory(category.id);
            const openCount = categoryTasks.filter((t) => !t.isDone).length;
            const isSelected = category.id === activeMobileCategory.id;

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedMobileCategoryId(category.id)}
                className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-subtle bg-surface text-secondary active:bg-hover"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <span>{category.name}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                    isSelected
                      ? "bg-black/15 text-accent-foreground"
                      : "bg-elevated text-muted"
                  }`}
                >
                  {openCount}/{categoryTasks.length}
                </span>
              </button>
            );
          })}
        </div>

        <CategoryTaskList
          category={activeMobileCategory}
          tasks={getTasksForCategory(activeMobileCategory.id)}
          sortBy={getSortForCategory(activeMobileCategory.id)}
          isOwner={isOwner}
          onSortChange={(nextSort) =>
            handleSortChange(activeMobileCategory.id, nextSort)
          }
          onToggleTask={handleToggleTask}
          onEditTask={(task) => setModalState({ mode: "edit", task })}
          onQuickAddInCategory={(categoryId) =>
            setModalState({ mode: "create", categoryId })
          }
        />
      </div>

      {/* Desktop: niezależne kolumny kategorii (elastyczne dla dowolnej liczby kategorii) */}
      <div className="hidden items-start gap-4 md:grid md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <CategoryTaskList
            key={category.id}
            category={category}
            tasks={getTasksForCategory(category.id)}
            sortBy={getSortForCategory(category.id)}
            isOwner={isOwner}
            onSortChange={(nextSort) => handleSortChange(category.id, nextSort)}
            onToggleTask={handleToggleTask}
            onEditTask={(task) => setModalState({ mode: "edit", task })}
            onQuickAddInCategory={(categoryId) =>
              setModalState({ mode: "create", categoryId })
            }
          />
        ))}
      </div>

      {/* Mobile FAB: dodawanie jedną ręką (nad dolnym paskiem garaży) */}
      {isOwner ? (
        <button
          type="button"
          aria-label="Dodaj nową pozycję"
          onClick={() =>
            setModalState({
              mode: "create",
              categoryId: activeMobileCategory.id,
            })
          }
          className="fixed bottom-20 right-4 z-20 inline-flex h-13 items-center gap-2 rounded-2xl bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-lg shadow-black/50 transition-transform active:scale-95 md:hidden"
        >
          <Plus className="h-5 w-5" />
          Dodaj
        </button>
      ) : null}

      {modalState.mode !== "closed" ? (
        <TaskModal
          carId={carId}
          categories={categories}
          defaultCategoryId={
            modalState.mode === "create"
              ? modalState.categoryId
              : modalState.task.categoryId
          }
          task={modalState.mode === "edit" ? modalState.task : undefined}
          onClose={() => setModalState({ mode: "closed" })}
        />
      ) : null}
    </div>
  );
}
