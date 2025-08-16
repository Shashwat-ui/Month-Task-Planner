// export type Category = 'To Do' | 'In Progress' | 'Review' | 'Completed';
export const categories = ['To Do', 'In Progress', 'Review', 'Completed'] as const;
export type Category = typeof categories[number];

export interface Task {
  id: string;
  name: string;
  category: Category;
  start: string; // ISO yyyy-MM-dd (inclusive)
  end: string;   // ISO yyyy-MM-dd (inclusive)
}

export interface FiltersState {
  categories: Category[];
  withinWeeks: 1 | 2 | 3 | null;
  search: string;
}
export const __types_marker = true;