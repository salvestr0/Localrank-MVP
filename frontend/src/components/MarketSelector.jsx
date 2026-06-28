import { ChevronDown, Globe2, MapPin } from 'lucide-react';
import { cityOptions, markets } from '../data';

export default function MarketSelector({country,city,onCountry,onCity,compact=false}) {
  return <div className={`market-selector ${compact?'compact':''}`}>
    <label><span><Globe2/> Country</span><div><select value={country} onChange={e=>onCountry(e.target.value)}>{markets.map(m=><option value={m.country} key={m.country}>{m.flag} {m.label}</option>)}</select><ChevronDown/></div></label>
    <i className="market-arrow">→</i>
    <label><span><MapPin/> City</span><div><select value={city} onChange={e=>onCity(e.target.value)}>{cityOptions(country).map(c=><option value={c.name} key={c.name}>{c.name}{c.live?' · Live':' · Soon'}</option>)}</select><ChevronDown/></div></label>
  </div>;
}
