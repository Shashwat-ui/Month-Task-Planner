import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { Task, FiltersState } from '../types2.ts';
// import type { Category } from '../types2.ts'; // used in runtime (Record<Category, string>)
 
import type { Category } from '../types2.ts';
// import type { Task, FiltersState } from '../types2.ts'; // used only in types

type State = {
  tasks: Task[];
  filters: FiltersState;
};
type Action =
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'UPDATE_TASK'; task: Task }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'SET_FILTERS'; filters: Partial<FiltersState> }
  | { type: 'LOAD'; state: State }

const defaultState: State = {
  tasks: [],
  filters: { categories: ['To Do','In Progress','Review','Completed'], withinWeeks: null, search: '' },
};

const Ctx = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
}>({ state: defaultState, dispatch: () => {} })

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_TASK': return { ...state, tasks: [...state.tasks, action.task] };
    case 'UPDATE_TASK': return { ...state, tasks: state.tasks.map(t => t.id === action.task.id ? action.task : t) };
    case 'DELETE_TASK': return { ...state, tasks: state.tasks.filter(t => t.id !== action.id) };
    case 'SET_FILTERS': return { ...state, filters: { ...state.filters, ...action.filters } };
    case 'LOAD': return action.state;
    default: return state;
  }
}

const STORAGE_KEY = 'month-planner-v1';

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, defaultState);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { dispatch({ type: 'LOAD', state: JSON.parse(raw) }); } catch { /* empty */ }
    }
  }, []);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTasks = () => useContext(Ctx);

// helpers
// eslint-disable-next-line react-refresh/only-export-components
export const CAT_COLORS: Record<Category, string> = {
  'To Do': 'var(--todo)',
  'In Progress': 'var(--inprogress)',
  'Review': 'var(--review)',
  'Completed': 'var(--completed)',
};