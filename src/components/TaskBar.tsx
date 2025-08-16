import React, { useRef } from 'react';
import type { Task } from '../types2';
import { useDraggable } from '@dnd-kit/core';
import { taskDurationDays } from '../utils/calendar';

type Props = {
  task: Task;
  clipLeftPx: number;    // how much to clip because task spans before this cell
  widthPx: number;       // width across the days (in px)
  topPx: number;         // vertical stacking
  dayCellWidth: number;  // to convert px -> days during resize
  onResize: (taskId: string, deltaDays: number, edge: 'left'|'right') => void;
  onEdit: (task: Task) => void;
};

export default function TaskBar({ task, clipLeftPx, widthPx, topPx, dayCellWidth, onResize, onEdit }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id, data: { task } });
  const style: React.CSSProperties = {
    transform: isDragging && transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    left: 4 + clipLeftPx, width: Math.max(24, widthPx - clipLeftPx - 8), top: topPx
  };

  const resizing = useRef<{ edge: 'left'|'right'; startX: number }|null>(null);
  const onDown = (edge: 'left'|'right') => (e: React.MouseEvent) => {
    e.stopPropagation();
    resizing.current = { edge, startX: e.clientX };
    const startX = e.clientX;
    const onMove = (ev: MouseEvent) => {
      const deltaPx = ev.clientX - startX;
      const deltaDays = Math.round(deltaPx / dayCellWidth);
      if (deltaDays !== 0) {
        onResize(task.id, deltaDays, edge);
        resizing.current = { edge, startX: ev.clientX };
      }
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      resizing.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div
      className="task"
      ref={setNodeRef}
      data-cat={task.category}
      style={style}
      {...attributes}
      {...listeners}
      onDoubleClick={()=>onEdit(task)}
      title={`${task.name} (${task.category})  ${task.start}  ${task.end}  ${taskDurationDays(task.start, task.end)} day(s)`}
    >
      <span className="handle left" onMouseDown={onDown('left')} />
      <div className="name">{task.name}</div>
      <span className="handle right" onMouseDown={onDown('right')} />
    </div>
  );
}