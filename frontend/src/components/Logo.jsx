export default function Logo({dark=false}) {
  return <div className={`logo ${dark?'logo-dark':''}`}><span className="logo-mark"><i></i><i></i><i></i><i></i></span><strong>LokalLens</strong><small>SEA</small></div>;
}
