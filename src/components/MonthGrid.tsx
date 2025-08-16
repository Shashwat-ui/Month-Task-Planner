import  { useMemo, useRef, useState } from 'react';
import { DndContext, type DragEndEvent, DragOverlay } from '@dnd-kit/core';
import { addDays, isAfter, isBefore, parseISO } from 'date-fns';
import DayCell from './DayCell';
import TaskBar from './TaskBar';
import Modal from './Modal';
import { useTasks } from '../context/TaskContext';
import type { Category, Task } from '../types2';
import { fmt, getMonthGrid, taskDurationDays } from '../utils/calendar';

type Props = {
  refDate: Date;
};

type Selection = { startISO: string; endISO: string } | null;

export default function MonthGrid({ refDate }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const { state, dispatch } = useTasks();
  const { tasks, filters } = state;

  const { days } = useMemo(() => getMonthGrid(refDate.getFullYear(), refDate.getMonth()), [refDate]);

  // Derived sizes for positioning tasks
  const cellRects = () => {
    const el = gridRef.current;
    if (!el) return { width: 140, height: 100 };
    const firstCell = el.querySelector('.cell') as HTMLElement | null;
    if (!firstCell) return { width: 140, height: 100 };
    const r = firstCell.getBoundingClientRect();
    return { width: r.width, height: r.height };
  };

  // Filtered tasks
  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const cutoff = filters.withinWeeks ? addDays(new Date(), filters.withinWeeks * 7) : null;
    return tasks.filter(t => {
      if (!filters.categories.includes(t.category)) return false;
      if (q && !t.name.toLowerCase().includes(q)) return false;
      if (cutoff) {
        // include if any part of task is within cutoff from today
        const s = parseISO(t.start);         if (isAfter(s, cutoff)) return false;
      }
      return true;
    });
  }, [tasks, filters]);

  // Create selection by dragging across cells
  const onCellMouseDown = (_: React.MouseEvent, d: Date) => {
    const iso = fmt(d);
    setSelection({ startISO: iso, endISO: iso });
  };
  const onCellEnter = (_: React.MouseEvent, d: Date) => {
    if (!selection) return;
    const iso = fmt(d);
    const s = parseISO(selection.startISO);
    const e = parseISO(iso);
    setSelection({ startISO: fmt(isBefore(e, s) ? e : s), endISO: fmt(isAfter(e, s) ? e : s) });
  };
  const onCellMouseUp = () => {
    if (selection) {
      setShowCreate(true);
    }
  };

  const createTask = ({ name, category }: { name: string; category: Category }) => {
    if (!selection) return;
    const id = crypto.randomUUID?.() ?? String(Math.random());
    const t: Task = { id, name: name.trim(), category, start: selection.startISO, end: selection.endISO };
    dispatch({ type: 'ADD_TASK', task: t });
    setSelection(null);
    setShowCreate(false);
  };

  // Task editing modal (category/name change)
  const editTask = (task: Task) => setEditing(task);
  const saveEdit = ({ name, category }: { name: string; category: Category }) => {
    if (!editing) return;
    dispatch({ type: 'UPDATE_TASK', task: { ...editing, name: name.trim(), category }});
    setEditing(null);
  };

  // Drag to move (keeps duration)
  const onDragEnd = (e: DragEndEvent) => {
    const id = e.active?.id as string;
    const data = e.active?.data?.current as { task: Task } | undefined;
    if (!id || !data) return;
    // Compute drop day by using pointer coordinates vs grid cells
    let clientX = 0, clientY = 0;
    const event = e.activatorEvent;
    if (event && typeof event === 'object' && 'clientX' in event && 'clientY' in event) {
      clientX = (event as MouseEvent).clientX;
      clientY = (event as MouseEvent).clientY;
    }
    const pointerX = e.delta.x + clientX;
    const pointerY = e.delta.y + clientY;
    const grid = gridRef.current;
    if (!grid) return;

    const rect = grid.getBoundingClientRect();
    if (pointerX < rect.left || pointerX > rect.right || pointerY < rect.top || pointerY > rect.bottom) return;
    const cols = 7;
    const { width, height } = cellRects();
    const col = Math.floor((pointerX - rect.left) / width);
    const row = Math.floor((pointerY - rect.top - 24) / height); // minus weekday header height approximation
    const index = Math.max(0, Math.min(days.length-1, row * cols + col));
    const duration = taskDurationDays(data.task.start, data.task.end);
    const newStart = fmt(days[index]);
    const newEnd = fmt(addDays(days[index], duration - 1));
    dispatch({ type: 'UPDATE_TASK', task: { ...data.task, start: newStart, end: newEnd }});
  };

  // Resize edges (live)
  const onResize = (taskId: string, deltaDays: number, edge: 'left'|'right') => {
    const t = tasks.find(x => x.id === taskId);
    if (!t || deltaDays === 0) return;
    if (edge === 'left') {
      const newStart = fmt(addDays(parseISO(t.start), deltaDays));
      if (isAfter(parseISO(newStart), parseISO(t.end))) return;
      dispatch({ type:'UPDATE_TASK', task: { ...t, start: newStart }});
    } else {
      const newEnd = fmt(addDays(parseISO(t.end), deltaDays));
      if (isBefore(parseISO(newEnd), parseISO(t.start))) return;
      dispatch({ type:'UPDATE_TASK', task: { ...t, end: newEnd }});
    }
  };

  // Layout: stack tasks within each day row (simple packer)
  const dayIndex = (iso: string) => days.findIndex(d => fmt(d) === iso);
  const { width: cellW } = cellRects();
  const perRowStacks: Record<number, number> = {}; // day-row -> next y offset
  const positions = useMemo(() => {
    const pos: Record<string, { leftIndex: number; spanDays: number; topPx: number }> = {};
    const cols = 7;
    filtered.forEach(t => {
      const startIdx = dayIndex(t.start);
      const endIdx = dayIndex(t.end);
      if (startIdx === -1 || endIdx === -1) return;
      const row = Math.floor(startIdx / cols);
      const stackKey = row;
      const top = (perRowStacks[stackKey] ?? 8);
      perRowStacks[stackKey] = top + 32; // stack vertical
      pos[t.id] = { leftIndex: startIdx, spanDays: endIdx - startIdx + 1, topPx: top };
    });
    return pos;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, refDate.toISOString()]);

  // Selection overlay styling
  const selectionOverlay = () => {
    if (!selection) return null;
    const sIdx = dayIndex(selection.startISO);
    const eIdx = dayIndex(selection.endISO);
    if (sIdx < 0 || eIdx < 0) return null;
    const left = (Math.min(sIdx, eIdx) % 7) * cellW;
    const right = (6 - (Math.max(sIdx, eIdx) % 7)) * cellW;
    return <div className="selection" style={{ left, right }} />;
  };

  return (
    <div className="panel">
      <div className="grid" ref={gridRef}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="weekday">{d}</div>)}
        <DndContext onDragEnd={onDragEnd}>
          {days.map((d, idx) => (
            <DayCell
              key={fmt(d)} date={d} monthRef={refDate}
              dataIndex={idx}
              onMouseDown={onCellMouseDown}
              onMouseEnter={onCellEnter}
              onMouseUp={onCellMouseUp}
            >
              {/* tasks that start in this cell (we render only once per task) */}
              {filtered.map(t => {
                const pos = positions[t.id];
                if (!pos) return null;
                if (pos.leftIndex !== idx) return null;
                const widthPx = pos.spanDays * cellW;
                const clipLeftPx = 0;
                return (
                  <TaskBar
                    key={t.id}
                    task={t}
                    clipLeftPx={clipLeftPx}
                    widthPx={widthPx}
                    topPx={pos.topPx}
                    dayCellWidth={cellW}
                    onResize={onResize}
                    onEdit={editTask}
                  />
                )
              })}
              {/* selection overlay only on first/last row affected; visually fine */}
              {selection && idx === Math.min(days.findIndex(x => fmt(x)===selection.startISO), days.findIndex(x => fmt(x)===selection.endISO)) ? selectionOverlay() : null}
            </DayCell>
          ))}
          <DragOverlay />
        </DndContext>
      </div>

      {/* Create modal on selection */}
      <Modal
        open={showCreate}
        onClose={() => { setShowCreate(false); setSelection(null); }}
        onSubmit={createTask}
        title="Create Task"
        initial={selection ? { start: selection.startISO, end: selection.endISO } : undefined}
      />

      {/* Edit modal on double click */}
      <Modal
        open={!!editing}
        onClose={()=>setEditing(null)}
        onSubmit={saveEdit}
        title="Edit Task"
        initial={editing ?? undefined}
      />
    </div>
  );
}