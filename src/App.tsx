import { useState } from 'react';
import Header from './components/Header';
import FiltersPanel from './components/FiltersPanel';
import MonthGrid from './components/MonthGrid';
import { TaskProvider } from './context/TaskContext';
import { addMonths } from 'date-fns';

export default function App() {
  const [refDate, setRefDate] = useState(new Date());

  return (
    <TaskProvider>
      <div className="container">
        <Header
          refDate={refDate}
          onPrev={()=>setRefDate(d=>addMonths(d, -1))}
          onNext={()=>setRefDate(d=>addMonths(d, 1))}
          onToday={()=>setRefDate(new Date())}
        />
        <div className="layout">
          <FiltersPanel />
          <MonthGrid refDate={refDate} />
        </div>
      </div>
    </TaskProvider>
  );
}