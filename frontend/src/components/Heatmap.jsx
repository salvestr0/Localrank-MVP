export default function Heatmap({points=[], size=5, compact=false}) {
  const rankClass = rank => !rank ? 'nf' : rank<=3 ? 'great' : rank<=7 ? 'good' : rank<=12 ? 'fair' : 'poor';
  return <div className={`heatmap ${compact?'heatmap-compact':''}`} style={{'--grid':size}}>
    {points.map((p,i)=><div key={i} className={`rank-cell ${rankClass(p.rank)}`} title={`Grid point ${p.row_index+1},${p.col_index+1}: ${p.rank||'Not found'}`}><span>{p.rank||'—'}</span></div>)}
  </div>;
}
