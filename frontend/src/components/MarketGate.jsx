import { useState } from 'react';
import { Check, Clock3, MapPin, MessageCircle } from 'lucide-react';
import { flagFor } from '../data';

export default function MarketGate({country,city,children}) {
  const [notified,setNotified]=useState(false);
  return <div className="market-gate">
    <div className="market-blurred" aria-hidden="true">{children}</div>
    <div className="market-waiting" role="status">
      <span className="waiting-clock"><Clock3/></span>
      <span className="waiting-flag">{flagFor(country)}</span>
      <p className="eyebrow">Coverage queue</p>
      <h2>{city} is getting ready.</h2>
      <p>We’re tuning local ranking signals and neighbourhood coverage before opening this market.</p>
      <button className={`button ${notified?'notified':'warm'}`} onClick={()=>setNotified(true)}>{notified?<><Check/> You’re on the early-access list</>:<><MessageCircle/> Notify me on WhatsApp</>}</button>
      <small><MapPin/> Live today: Kuala Lumpur · Singapore · Bangkok</small>
    </div>
  </div>;
}
