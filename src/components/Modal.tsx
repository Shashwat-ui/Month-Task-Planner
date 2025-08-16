import { useEffect, useRef, useState } from 'react';
import type { Category, Task } from '../types2';

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: { name: string; category: Category }) => void;
  initial?: Partial<Task>;
  title?: string;
};

const categories: Category[] = ['To Do','In Progress','Review','Completed'];

export default function Modal({ open, onClose, onSubmit, initial, title }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [cat, setCat] = useState<Category>((initial?.category as Category) ?? 'To Do');
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? '');
      setCat((initial?.category as Category) ?? 'To Do');
      setTimeout(() => ref.current?.focus(), 0);
    }
  }, [open, initial]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>{title ?? 'New Task'}</h3>
        <div className="small">
          {initial?.start && initial?.end
            ? <>From <b>{initial.start}</b> to <b>{initial.end}</b> ({initial.start===initial.end?'1 day':''})</>
            : null}
        </div>
        <div className="row">
          <label>Task name</label>
          <input ref={ref} className="input" placeholder="e.g. Write PRD" value={name} onChange={e=>setName(e.target.value)}/>
        </div>
        <div className="row">
          <label>Category</label>
          <select className="select" value={cat} onChange={e=>setCat(e.target.value as Category)}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="row" style={{display:'flex', gap:8}}>
          <button className="button" onClick={()=>onSubmit({ name, category: cat })} disabled={!name.trim()}>Save</button>
          <button className="button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}