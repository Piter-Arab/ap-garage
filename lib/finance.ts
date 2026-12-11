import type { TaskPriority } from "@/db/schema";
import { type CarCategoryItem, TASK_PRIORITIES } from "./tasks";

export interface FinanceTaskInput {
  carId: string;
  categoryId: string;
  priceGrosze: number;
  priority: TaskPriority;
  isDone: boolean;
}

export interface FinanceCarInput {
  id: string;
  name: string;
}

export interface CategoryFinanceSummary {
  categoryId: string;
  name: string;
  color: string;
  taskCount: number;
  doneCount: number;
  totalGrosze: number;
  spentGrosze: number;
  remainingGrosze: number;
  sharePercent: number;
}

export interface PriorityFinanceSummary {
  priority: TaskPriority;
  label: string;
  openCount: number;
  doneCount: number;
  openGrosze: number;
  spentGrosze: number;
  totalGrosze: number;
}

export interface CarFinanceSummary {
  totalGrosze: number;
  spentGrosze: number;
  remainingGrosze: number;
  urgentOpenGrosze: number;
  completionPercent: number;
  totalTasks: number;
  doneTasks: number;
  byCategory: CategoryFinanceSummary[];
  byPriority: PriorityFinanceSummary[];
}

export interface GarageCarFinancePoint {
  carId: string;
  name: string;
  totalGrosze: number;
  spentGrosze: number;
  remainingGrosze: number;
  sharePercent: number;
}

export interface GarageFinanceSummary {
  totalGrosze: number;
  spentGrosze: number;
  remainingGrosze: number;
  urgentOpenGrosze: number;
  completionPercent: number;
  totalTasks: number;
  doneTasks: number;
  byCategory: CategoryFinanceSummary[];
  byCar: GarageCarFinancePoint[];
}

function calculatePercent(part: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.round((part / total) * 100);
}

function aggregateByCategory(
  categories: readonly CarCategoryItem[],
  tasks: readonly FinanceTaskInput[],
  totalGrosze: number,
): CategoryFinanceSummary[] {
  return categories.map((category) => {
    const categoryTasks = tasks.filter(
      (task) => task.categoryId === category.id,
    );
    const doneTasks = categoryTasks.filter((task) => task.isDone);
    const categoryTotal = categoryTasks.reduce(
      (sum, task) => sum + task.priceGrosze,
      0,
    );
    const categorySpent = doneTasks.reduce(
      (sum, task) => sum + task.priceGrosze,
      0,
    );

    return {
      categoryId: category.id,
      name: category.name,
      color: category.color,
      taskCount: categoryTasks.length,
      doneCount: doneTasks.length,
      totalGrosze: categoryTotal,
      spentGrosze: categorySpent,
      remainingGrosze: categoryTotal - categorySpent,
      sharePercent: calculatePercent(categoryTotal, totalGrosze),
    };
  });
}

function aggregateByPriority(
  tasks: readonly FinanceTaskInput[],
): PriorityFinanceSummary[] {
  return [...TASK_PRIORITIES].reverse().map((meta) => {
    const priorityTasks = tasks.filter((task) => task.priority === meta.value);
    const openTasks = priorityTasks.filter((task) => !task.isDone);
    const doneTasks = priorityTasks.filter((task) => task.isDone);
    const openGrosze = openTasks.reduce(
      (sum, task) => sum + task.priceGrosze,
      0,
    );
    const spentGrosze = doneTasks.reduce(
      (sum, task) => sum + task.priceGrosze,
      0,
    );

    return {
      priority: meta.value,
      label: meta.label,
      openCount: openTasks.length,
      doneCount: doneTasks.length,
      openGrosze,
      spentGrosze,
      totalGrosze: openGrosze + spentGrosze,
    };
  });
}

export function buildCarFinanceSummary(
  categories: readonly CarCategoryItem[],
  tasks: readonly FinanceTaskInput[],
): CarFinanceSummary {
  const totalGrosze = tasks.reduce((sum, task) => sum + task.priceGrosze, 0);
  const doneTasks = tasks.filter((task) => task.isDone);
  const spentGrosze = doneTasks.reduce(
    (sum, task) => sum + task.priceGrosze,
    0,
  );
  const urgentOpenGrosze = tasks
    .filter((task) => !task.isDone && task.priority === "urgent")
    .reduce((sum, task) => sum + task.priceGrosze, 0);

  return {
    totalGrosze,
    spentGrosze,
    remainingGrosze: totalGrosze - spentGrosze,
    urgentOpenGrosze,
    completionPercent: calculatePercent(spentGrosze, totalGrosze),
    totalTasks: tasks.length,
    doneTasks: doneTasks.length,
    byCategory: aggregateByCategory(categories, tasks, totalGrosze),
    byPriority: aggregateByPriority(tasks),
  };
}

export function buildGarageFinanceSummary(
  categories: readonly CarCategoryItem[],
  carsList: readonly FinanceCarInput[],
  tasks: readonly FinanceTaskInput[],
): GarageFinanceSummary {
  const totalGrosze = tasks.reduce((sum, task) => sum + task.priceGrosze, 0);
  const doneTasks = tasks.filter((task) => task.isDone);
  const spentGrosze = doneTasks.reduce(
    (sum, task) => sum + task.priceGrosze,
    0,
  );
  const urgentOpenGrosze = tasks
    .filter((task) => !task.isDone && task.priority === "urgent")
    .reduce((sum, task) => sum + task.priceGrosze, 0);

  const byCar: GarageCarFinancePoint[] = carsList
    .map((car) => {
      const carTasks = tasks.filter((task) => task.carId === car.id);
      const carTotal = carTasks.reduce(
        (sum, task) => sum + task.priceGrosze,
        0,
      );
      const carSpent = carTasks
        .filter((task) => task.isDone)
        .reduce((sum, task) => sum + task.priceGrosze, 0);

      return {
        carId: car.id,
        name: car.name,
        totalGrosze: carTotal,
        spentGrosze: carSpent,
        remainingGrosze: carTotal - carSpent,
        sharePercent: calculatePercent(carTotal, totalGrosze),
      };
    })
    .sort((a, b) => b.totalGrosze - a.totalGrosze);

  return {
    totalGrosze,
    spentGrosze,
    remainingGrosze: totalGrosze - spentGrosze,
    urgentOpenGrosze,
    completionPercent: calculatePercent(spentGrosze, totalGrosze),
    totalTasks: tasks.length,
    doneTasks: doneTasks.length,
    byCategory: aggregateByCategory(categories, tasks, totalGrosze),
    byCar,
  };
}
