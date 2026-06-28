import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Coffee, Eye, KeyRound, MapPin, MessageCircle, ScanSearch, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { AppContext } from '../App';
import { api } from '../api';
import { cityOptions, flagFor, isMarketLive, timeAgo } from '../data';
import Heatmap from '../components/Heatmap';
import MarketGate from '../components/MarketGate';
import MarketSelector from '../components/MarketSelector';

export default function Dashboard(){
  const [businesses,setBusinesses]=useState([]),[keywords,setKeywords]=useState([]),[scans,setScans]=useState([]);
  const [country,setCountry]=useState('Malaysia'),[city,setCity]=useState('Kuala Lumpur');
  const {user}=useContext(AppContext);
  useEffect(()=>{Promise.all([api('/businesses'),api('/keywords'),api('/scans')]).then(([b,k,s])=>{setBusinesses(b);setKeywords(k);setScans(s)})},[]);
  const changeCountry=value=>{setCountry(value);setCity(cityOptions(value)[0].name)};
  const live=isMarketLive(country,city);
  const visible=scans.filter(s=>s.city===city); const latest=visible[0]||scans[0];
  const stats=useMemo(()=>{const sample=visible.length?visible:scans;const avg=sample.length?(sample.reduce((a,s)=>a+s.average_rank,0)/sample.length).toFixed(1):'—';const vis=sample.length?Math.round(sample.reduce((a,s)=>a+s.visibility_score,0)/sample.length):0;return {avg,vis}},[scans,visible]);
  const date=new Intl.DateTimeFormat('en-SG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  const setup=[
    {label:'Add a business',detail:'Name, location & WhatsApp',done:businesses.length>0,to:'/businesses'},
    {label:'Choose keywords',detail:'What local customers search',done:keywords.length>0,to:'/keywords'},
    {label:'Check your neighbourhood',detail:'Run your first rank grid',done:scans.length>0,to:'/scan'}
  ];
  const opportunities=[{title:'Add WhatsApp CTA to 3 profiles',meta:'High impact · about 15 min',icon:'WA'},{title:'Try multilingual search phrases',meta:'English, Bahasa Malaysia, 中文',icon:'文'},{title:'Reply to recent customer reviews',meta:'A warm reply builds local trust',icon:'★'}];
  const workspace=<>
    <section className="stats-grid"><article className="stat-card interactive-card"><div><span>People finding you</span><Eye/></div><strong>{stats.vis}<small>%</small></strong><p className="positive"><TrendingUp/> 8.4% <span>this month</span></p><i className="stat-line green"></i></article><article className="stat-card interactive-card"><div><span>Average map position</span><MapPin/></div><strong>{stats.avg}</strong><p className="positive"><TrendingDown/> 1.2 places <span>better</span></p><i className="stat-line blue"></i></article><article className="stat-card interactive-card"><div><span>Search phrases watched</span><KeyRound/></div><strong>{keywords.length}</strong><p><span>Across {businesses.length} local businesses</span></p><i className="stat-line amber"></i></article><article className="stat-card interactive-card"><div><span>Last neighbourhood check</span><CheckCircle2/></div><strong className="status-strong">All done</strong><p><span>{timeAgo(latest?.created_at)}</span></p><i className="stat-line violet"></i></article></section>
    <section className="dashboard-grid"><article className="panel performance-panel"><div className="panel-head"><div><span className="eyebrow">Latest neighbourhood check</span><h2>{latest?.business_name||'Ready for your first check'}</h2><p>{latest?`${latest.keyword} · ${city}`:'Choose a business and a phrase to begin.'}</p></div>{latest&&<span className="score-ring" style={{'--score':`${latest.visibility_score*3.6}deg`}}><strong>{latest.visibility_score}</strong><small>visibility</small></span>}</div>{latest?<div className="scan-preview"><div className="map-frame"><div className="map-lines"></div><Heatmap points={latest.points} size={latest.grid_size}/><span className="map-label label-one">Neighbourhood core</span><span className="map-label label-two">Outer area</span></div><div className="scan-summary"><div><span>Average spot</span><strong>{latest.average_rank}</strong><small className="positive"><TrendingDown/> moving up</small></div><div><span>Top 3 areas</span><strong>{latest.top3_cells}<small> / {latest.grid_size**2}</small></strong><small>strong grid points</small></div><div><span>Needs a little love</span><strong>{latest.weak_cells}</strong><small>weaker points</small></div><Link to="/scan">Open the full map <ArrowRight/></Link></div></div>:<div className="empty-inline"><ScanSearch/><p>No neighbourhood check here yet.</p><Link to="/scan">Check it now</Link></div>}</article>
      <article className="panel opportunity-panel"><div className="panel-title-row"><div><span className="eyebrow">Simple wins for this week</span><h2>What to do next</h2></div><Link to="/recommendations">See all</Link></div><div className="opportunity-list">{opportunities.map(o=><Link to="/recommendations" className="opportunity" key={o.title}><span>{o.icon}</span><div><strong>{o.title}</strong><small>{o.meta}</small></div><ArrowRight/></Link>)}</div><div className="insight-card"><MessageCircle/><div><strong>Made for how SEA businesses talk</strong><p>Keep WhatsApp one tap away from every local search journey.</p></div></div></article>
    </section>
    <section className="panel recent-panel"><div className="panel-title-row"><div><span className="eyebrow">A quick look back</span><h2>Recent neighbourhood checks</h2></div><Link to="/scan">See scan history <ArrowRight/></Link></div><div className="table-wrap"><table><thead><tr><th>Business</th><th>Customer search</th><th>City</th><th>Map position</th><th>Visibility</th><th>Checked</th><th></th></tr></thead><tbody>{scans.slice(0,6).map(s=><tr key={s.id}><td><span className="business-avatar">{s.business_name.slice(0,2).toUpperCase()}</span><strong>{s.business_name}</strong></td><td>{s.keyword}</td><td><MapPin/>{s.city}</td><td><strong>#{s.average_rank}</strong></td><td><span className={`score-pill ${s.visibility_score>65?'high':'mid'}`}>{s.visibility_score}%</span></td><td>{timeAgo(s.created_at)}</td><td><Link to="/scan">Open <ArrowRight/></Link></td></tr>)}</tbody></table></div></section>
  </>;
  return <><div className="page-heading daily-heading"><div><span className="eyebrow">{date}</span><h1>Morning, {user?.name?.split(' ')[0]||'Aisha'} <span>☀️</span></h1><p>Your local morning brief—clear, calm, and ready with the kopi.</p></div><Link className="button warm" to="/scan"><ScanSearch/> Check rankings</Link></div>
    <section className="market-panel"><div className="market-panel-copy"><span className="market-flag">{flagFor(country)}</span><div><span className="eyebrow">Your local view</span><h2>{city} daily pulse</h2><p>Pick a country first, then the city you look after.</p></div></div><MarketSelector country={country} city={city} onCountry={changeCountry} onCity={setCity}/></section>
    <section className="onboarding-strip"><div className="onboarding-intro"><span className="kopi-icon"><Coffee/></span><div><span className="eyebrow">Start here</span><h2>Three small steps. That’s it.</h2><p>Follow this order whenever you add a new client.</p></div></div><div className="onboarding-steps">{setup.map((s,i)=><Link to={s.to} className={s.done?'done':''} key={s.label}><span>{s.done?<Check/>:i+1}</span><div><strong>{s.label}</strong><small>{s.detail}</small></div><ArrowRight/></Link>)}</div></section>
    {live?workspace:<MarketGate country={country} city={city}>{workspace}</MarketGate>}
  </>;
}
