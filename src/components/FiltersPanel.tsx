import type { Category } from '../types2';
import { useTasks } from '../context/TaskContext';

const cats: Category[] = ['To Do','In Progress','Review','Completed'];

export default function FiltersPanel() {
  const { state, dispatch } = useTasks();
  const { filters } = state;

  const toggleCat = (c: Category) => {
    const set = new Set(filters.categories);
    if (set.has(c)) set.delete(c); else set.add(c);
    dispatch({ type: 'SET_FILTERS', filters: { categories: Array.from(set) as Category[] } });
  };

  const setWithin = (w: 1|2|3|null) => dispatch({ type: 'SET_FILTERS', filters: { withinWeeks: w } });

  return (
    <div className="panel filters">
      <input
        className="input search"
        placeholder="Search tasks by name..."
        value={filters.search}
        onChange={e=>dispatch({ type:'SET_FILTERS', filters: { search: e.target.value }})}
      />
      <div>
        <div className="small" style={{marginBottom:6}}>Categories</div>
        <div className="row">
          {cats.map(c => (
            <label key={c} className="button" style={{display:'inline-flex', gap:8, alignItems:'center'}}>
              <input type="checkbox" className="checkbox" checked={filters.categories.includes(c)}
                onChange={()=>toggleCat(c)} />
              {c}
            </label>
          ))}
        </div>
      </div>
      <div>
        <div className="small" style={{marginBottom:6}}>Time-based</div>
        <div className="row">
          {[1,2,3].map(w => (
            <button key={w} className="button" onClick={()=>setWithin(w as 1|2|3)}
              style={filters.withinWeeks===w?{outline:'2px solid var(--accent)'}:undefined}>
              Within {w} week{w>1?'s':''}
            </button>
          ))}
          <button className="button" onClick={()=>setWithin(null)}
            style={filters.withinWeeks===null?{outline:'2px solid var(--accent)'}:undefined}>
            Any time
          </button>
        </div>
      </div>
      <div className="small">Filters are cumulative and update live.</div>
    </div>
  );
}