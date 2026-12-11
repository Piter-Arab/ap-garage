import type { TaskPriority } from "@/db/schema";

export interface CarCategoryItem {
  id: string;
  name: string;
  slug: string;
  color: string;
  sortOrder: number;
}

export interface CarTaskItem {
  id: string;
  carId: string;
  categoryId: string;
  title: string;
  notes: string | null;
  priceGrosze: number;
  priority: TaskPriority;
  isDone: boolean;
  createdAt: string;
}

export type TaskSortOption =
  | "priority"
  | "price_desc"
  | "price_asc"
  | "status"
  | "newest";

export interface PriorityMeta {
  value: TaskPriority;
  label: string;
  weight: number;
  badgeClass: string;
  activeButtonClass: string;
}

export const TASK_PRIORITIES: readonly PriorityMeta[] = [
  {
    value: "chill",
    label: "chill",
    weight: 1,
    badgeClass:
      "border-priority-chill/30 bg-priority-chill/15 text-priority-chill",
    activeButtonClass:
      "border-priority-chill/60 bg-priority-chill/20 text-priority-chill",
  },
  {
    value: "mid",
    label: "mid",
    weight: 2,
    badgeClass: "border-priority-mid/30 bg-priority-mid/15 text-priority-mid",
    activeButtonClass:
      "border-priority-mid/60 bg-priority-mid/20 text-priority-mid",
  },
  {
    value: "urgent",
    label: "pali się",
    weight: 3,
    badgeClass:
      "border-priority-urgent/30 bg-priority-urgent/15 text-priority-urgent",
    activeButtonClass:
      "border-priority-urgent/60 bg-priority-urgent/20 text-priority-urgent",
  },
];

export const TASK_PRIORITY_MAP: Readonly<Record<TaskPriority, PriorityMeta>> = {
  chill: TASK_PRIORITIES[0],
  mid: TASK_PRIORITIES[1],
  urgent: TASK_PRIORITIES[2],
};

export const TASK_SORT_OPTIONS: readonly {
  value: TaskSortOption;
  label: string;
}[] = [
  { value: "priority", label: "Priorytet" },
  { value: "price_desc", label: "Cena: od najwyższej" },
  { value: "price_asc", label: "Cena: od najniższej" },
  { value: "status", label: "Status: do zrobienia" },
  { value: "newest", label: "Najnowsze" },
];

export function sortTasks(
  items: readonly CarTaskItem[],
  sortBy: TaskSortOption,
): CarTaskItem[] {
  return [...items].sort((a, b) => {
    const timeDiff =
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    const priorityDiff =
      TASK_PRIORITY_MAP[b.priority].weight -
      TASK_PRIORITY_MAP[a.priority].weight;

    switch (sortBy) {
      case "priority": {
        if (a.isDone !== b.isDone) {
          return a.isDone ? 1 : -1;
        }
        if (priorityDiff !== 0) {
          return priorityDiff;
        }
        return timeDiff;
      }
      case "price_desc": {
        if (b.priceGrosze !== a.priceGrosze) {
          return b.priceGrosze - a.priceGrosze;
        }
        return priorityDiff || timeDiff;
      }
      case "price_asc": {
        if (a.priceGrosze !== b.priceGrosze) {
          return a.priceGrosze - b.priceGrosze;
        }
        return priorityDiff || timeDiff;
      }
      case "status": {
        if (a.isDone !== b.isDone) {
          return a.isDone ? 1 : -1;
        }
        return timeDiff;
      }
      default: {
        return timeDiff;
      }
    }
  });
}
