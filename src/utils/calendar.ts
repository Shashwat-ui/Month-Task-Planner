import { addDays, eachDayOfInterval, endOfMonth, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, endOfWeek, parseISO, differenceInCalendarDays } from 'date-fns';

export const fmt = (d: Date) => format(d, 'yyyy-MM-dd');
export const parseDay = (iso: string) => parseISO(iso);

export function getMonthGrid(year: number, monthIndex0: number) {
  const first = startOfMonth(new Date(year, monthIndex0, 1));
  const last = endOfMonth(first);
  const gridStart = startOfWeek(first, { weekStartsOn: 0 }); // Sun
  const gridEnd = endOfWeek(last, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  return { days, first, last, gridStart, gridEnd };
}

export function isToday(d: Date) {
  return isSameDay(d, new Date());
}

export function inSameMonth(d: Date, ref: Date) {
  return isSameMonth(d, ref);
}

export function clampDayISO(iso: string, minISO: string, maxISO: string) {
  const d = parseISO(iso);
  const min = parseISO(minISO);
  const max = parseISO(maxISO);
  if (d < min) return fmt(min);
  if (d > max) return fmt(max);
  return iso;
}

export function taskDurationDays(startISO: string, endISO: string) {
  return differenceInCalendarDays(parseISO(endISO), parseISO(startISO)) + 1;
}

export function shiftTaskByDays(startISO: string, endISO: string, delta: number) {
  const s = addDays(parseISO(startISO), delta);
  const e = addDays(parseISO(endISO), delta);
  return { start: fmt(s), end: fmt(e) };
}