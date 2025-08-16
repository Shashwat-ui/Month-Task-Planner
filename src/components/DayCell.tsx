import React from 'react';
import { format } from 'date-fns';
import { isToday, inSameMonth } from '../utils/calendar';

type Props = {
  date: Date;
  monthRef: Date;
  children?: React.ReactNode;
  onMouseDown?: (e: React.MouseEvent, date: Date) => void;
  onMouseEnter?: (e: React.MouseEvent, date: Date) => void;
  onMouseUp?: (e: React.MouseEvent, date: Date) => void;
  dataIndex: number;
};

export default function DayCell({ date, monthRef, children, onMouseDown, onMouseEnter, onMouseUp, dataIndex }: Props) {
  const classes = ['cell'];
  if (isToday(date)) classes.push('today');
  if (!inSameMonth(date, monthRef)) classes.push('muted');
  return (
    <>
    <div
      className={classes.join(' ')}
      data-day-index={dataIndex}
      onMouseDown={e=>onMouseDown?.(e, date)}
      onMouseEnter={e=>onMouseEnter?.(e, date)}
      onMouseUp={e=>onMouseUp?.(e, date)}
      >
      <div className="cell-header">{format(date, 'd')}</div>
      {children}
    </div>
        </>
  );
}