import React from 'react';
import { format, addMonths } from 'date-fns';

type Props = {
  refDate: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
};

export default function Header({ refDate, onPrev, onNext, onToday }: Props) {
  return (
    <div className="panel header">
      <div className="row">
        <button className="button" onClick={onPrev}>←</button>
        <button className="button" onClick={onToday}>Today</button>
        <button className="button" onClick={onNext}>→</button>
      </div>
      <div className="title">{format(refDate, 'MMMM yyyy')}</div>
      <div className="legend">
        <span><span className="dot todo"></span>To Do</span>
        <span><span className="dot ip"></span>In Progress</span>
        <span><span className="dot rev"></span>Review</span>
        <span><span className="dot done"></span>Completed</span>
      </div>
    </div>
  );
}