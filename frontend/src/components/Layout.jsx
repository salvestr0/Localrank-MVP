import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Building2, KeyRound, ScanSearch, Users, FileText, ListChecks, LogOut, Menu, X, Bell, Search, ChevronDown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';

const navGroups = [
  { label:'Today', items:[['/dashboard','My morning brief',LayoutDashboard]] },
  { label:'1 · Set up', items:[['/businesses','Businesses',Building2],['/keywords','Customer searches',KeyRound]] },
  { label:'2 · Understand', items:[['/scan','Check rankings',ScanSearch],['/competitors','Nearby competitors',Users]] },
  { label:'3 · Improve', items:[['/recommendations','Next best steps',ListChecks],['/reports','Share a report',FileText]] }
];
const nav = navGroups.flatMap(g=>g.items);
export default function Layout({user,onLogout}) {
  const [open,setOpen]=useState(false); const location=useLocation(); const navigate=useNavigate();
  const current=nav.find(n=>location.pathname.startsWith(n[0]))?.[1]||'Workspace';
  return <div className="app-shell">
    {open&&<div className="mobile-overlay" onClick={()=>setOpen(false)}/>}<aside className={`sidebar ${open?'open':''}`}><div className="side-logo"><Logo dark/><button className="mobile-close" onClick={()=>setOpen(false)} aria-label="Close menu"><X/></button></div>
      <button className="workspace-chip"><span>AT</span><div><strong>Aisha’s local desk</strong><small>MYR · English</small></div><ChevronDown size={15}/></button>
      <nav>{navGroups.map(group=><div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map(([to,label,Icon])=><NavLink key={to} to={to} onClick={()=>setOpen(false)}><Icon size={19}/><span>{label}</span><i></i></NavLink>)}</div>)}</nav>
      <div className="side-bottom"><LinkTip/><div className="usage"><div><span>Neighbourhood checks</span><strong>12 left</strong></div><div className="progress"><i style={{width:'38%'}}/></div><small>Your plan refreshes next month</small></div><button className="user-row" onClick={()=>{onLogout();navigate('/')}}><span className="avatar">AT</span><span><strong>{user?.name||'Aisha Tan'}</strong><small>{user?.email}</small></span><LogOut size={16}/></button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><button className="menu-button" onClick={()=>setOpen(true)} aria-label="Open menu"><Menu/></button><span className="crumb">Your local desk /</span><strong>{current}</strong></div><div className="top-actions"><label className="quick-search"><Search size={16}/><input placeholder="Find a business…"/></label><button className="icon-button" aria-label="Notifications"><Bell size={19}/><i className="notification-dot"/></button><button className="avatar small" aria-label="Profile">AT</button></div></header><div className="page-wrap page-enter"><Outlet/></div></main>
  </div>;
}

function LinkTip(){return <div className="side-tip"><Sparkles/><div><strong>Not sure where to go?</strong><small>Follow steps 1 → 2 → 3 above.</small></div></div>}
