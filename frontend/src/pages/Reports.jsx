import { useContext, useEffect, useState } from 'react';
import { ArrowRight, BarChart3, Copy, ExternalLink, FileText, Plus, Printer, Share2 } from 'lucide-react';
import { AppContext } from '../App';
import { api } from '../api';
import { timeAgo } from '../data';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

export default function Reports(){
  const [reports,setReports]=useState([]),[scans,setScans]=useState([]),[modal,setModal]=useState(false),[scanId,setScanId]=useState('');const {notify}=useContext(AppContext);
  const load=()=>Promise.all([api('/reports'),api('/scans')]).then(([r,s])=>{setReports(r);setScans(s);setScanId(String(s[0]?.id||''))});useEffect(()=>{load()},[]);
  const create=async e=>{e.preventDefault();try{const r=await api('/reports',{method:'POST',body:{scan_id:Number(scanId)}});notify('Client report generated');setModal(false);load();window.open(`/report/${r.id}`,'_blank')}catch(e){notify(e.message,'error')}};
  const copy=id=>{navigator.clipboard.writeText(`${location.origin}/report/${id}`);notify('Share link copied')};
  return <><div className="page-heading"><div><span className="eyebrow">Step 3 · Share the good work</span><h1>A simple update for your client</h1><p>Turn the local map and next steps into a story anyone can understand.</p></div><button className="button warm" onClick={()=>setModal(true)} disabled={!scans.length}><Plus/> Make a report</button></div><section className="report-hero panel"><div><span className="report-hero-icon"><FileText/></span><div><span className="eyebrow">Made for a quick WhatsApp share</span><h2>Clear progress, without the jargon.</h2><p>The link opens on any phone and prints neatly to PDF.</p></div></div><div className="report-benefits"><span><Share2/> One-tap share link</span><span><Printer/> Print-ready</span><span><BarChart3/> Map + next steps</span></div></section>
    {reports.length?<div className="report-grid">{reports.map(r=><article className="report-card" key={r.id}><div className="report-cover"><span>LokalLens</span><FileText/><small>LOCAL VISIBILITY REPORT</small><strong>{r.business_name}</strong><p>{r.keyword}</p><i>Visibility {r.visibility_score}%</i></div><div className="report-card-body"><div><span className="status-dot"></span><small>Generated {timeAgo(r.created_at)}</small></div><h3>{r.title}</h3><div className="report-actions"><a className="button small-button" href={`/report/${r.id}`} target="_blank">Open report <ExternalLink/></a><button className="button ghost small-button" onClick={()=>copy(r.id)}><Copy/> Copy link</button></div></div></article>)}</div>:<EmptyState title="No reports yet" text="Run a local rank scan, then turn it into a client-ready update."/>}
    {modal&&<Modal title="Generate client report" onClose={()=>setModal(false)}><form className="stack-form" onSubmit={create}><label>Use scan<select value={scanId} onChange={e=>setScanId(e.target.value)}>{scans.map(s=><option value={s.id} key={s.id}>{s.business_name} · {s.keyword} · {s.visibility_score}%</option>)}</select></label><div className="report-preview-note"><FileText/><div><strong>Your report will include</strong><p>Business details, ranking grid, visibility score, competitor snapshot and prioritised recommendations.</p></div></div><div className="modal-actions"><button type="button" className="button ghost" onClick={()=>setModal(false)}>Cancel</button><button className="button">Generate & open <ArrowRight/></button></div></form></Modal>}
  </>;
}
