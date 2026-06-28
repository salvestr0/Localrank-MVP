import { SearchX } from 'lucide-react';
export default function EmptyState({title='Nothing here yet',text,action}) {
  return <div className="empty-state"><div className="empty-icon"><SearchX size={22}/></div><h3>{title}</h3>{text&&<p>{text}</p>}{action}</div>;
}
