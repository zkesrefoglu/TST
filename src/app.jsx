// ==================== APP SHELL ====================
(function() {
const { useState, useEffect, useRef } = React;
const { Ticker, Rail, StatusBar, CommandPalette } = window.ATOMS;
const { ATHLETES: AA } = window.DATA;
const { Home, Roster, Profile, Live } = window.PAGES;

// Tweaks: persisted in the HTML via EDITMODE markers (none here — we keep it simple)
// Tweak keys: viewport (desktop/mobile/compare), accent (red/cyan/amber), density (default/tight),
// profileVariant (A/B/C), tickerSpeed (fast/normal/slow), glitch (on/off)

const App = () => {
  // Route
  const [route, setRoute] = useState(() => localStorage.getItem('tst.route') || 'home');
  const [activeSlug, setActiveSlug] = useState(() => localStorage.getItem('tst.slug') || 'arda-guler');
  const [filterSport, setFilterSport] = useState('all');
  const [cmdOpen, setCmdOpen] = useState(false);

  // Tweaks
  const [viewport, setViewport] = useState('desktop');  // desktop | mobile | compare
  const [accent, setAccent] = useState('red');          // red | cyan | amber
  const [density, setDensity] = useState('default');    // default | tight
  const [profileVariant, setProfileVariant] = useState('A');  // A | B | C
  const [tweaksOpen, setTweaksOpen] = useState(false);
  const [tickerOn, setTickerOn] = useState(true);

  useEffect(() => { localStorage.setItem('tst.route', route); }, [route]);
  useEffect(() => { localStorage.setItem('tst.slug', activeSlug); }, [activeSlug]);

  // Accent color injection
  useEffect(() => {
    const accentMap = { red: '#E30A17', cyan: '#00D9FF', amber: '#FFB800' };
    document.documentElement.style.setProperty('--red', accentMap[accent]);
    document.documentElement.style.setProperty('--red-dim', accent==='red'?'#7a0810':accent==='cyan'?'#006280':'#8a6500');
  }, [accent]);

  // Tweaks activation (host toggle)
  useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.type === '__activate_edit_mode') setTweaksOpen(true);
      if (e.data?.type === '__deactivate_edit_mode') setTweaksOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({type:'__edit_mode_available'}, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(o => !o); return; }
      if (e.key === 'Escape') setCmdOpen(false);
      if (cmdOpen) return;
      if (e.key === '/') { e.preventDefault(); setCmdOpen(true); }
      if (e.key === '1') setRoute('home');
      if (e.key === '2') setRoute('roster');
      if (e.key === '3') setRoute('live');
      if (e.key === '4') setRoute('profile');
      if (e.key === '?') setTweaksOpen(t => !t);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cmdOpen]);

  const renderRoute = () => {
    if (route === 'home') return <Home setRoute={setRoute} setActiveSlug={setActiveSlug} setFilterSport={setFilterSport}/>;
    if (route === 'roster') return <Roster setRoute={setRoute} setActiveSlug={setActiveSlug} filterSport={filterSport} setFilterSport={setFilterSport}/>;
    if (route === 'live') return <Live setRoute={setRoute} setActiveSlug={setActiveSlug}/>;
    if (route === 'profile') return <Profile slug={activeSlug} setRoute={setRoute} setActiveSlug={setActiveSlug} variant={profileVariant}/>;
    return null;
  };

  // Mobile-specific frame
  if (viewport === 'mobile') {
    return (
      <div className="viewport">
        <div>
          <div className="device-label">IPHONE 15 · 390 × 844</div>
          <div className="mobile-device">
            <MobileApp route={route} setRoute={setRoute} activeSlug={activeSlug} setActiveSlug={setActiveSlug} profileVariant={profileVariant}/>
          </div>
        </div>
        {tweaksOpen && <TweaksPanel {...{viewport,setViewport,accent,setAccent,density,setDensity,profileVariant,setProfileVariant,tickerOn,setTickerOn, route, setRoute, setTweaksOpen}}/>}
      </div>
    );
  }

  if (viewport === 'compare') {
    return (
      <div className="viewport">
        <div>
          <div className="device-label">DESKTOP · 1440 × 900</div>
          <div className="desktop-frame" data-screen-label={`01 ${route}`}>
            <div className="app" data-screen-label="Desktop" style={{gridTemplateAreas:`"ticker ticker" "rail main" "status status"`, gridTemplateColumns:'56px 1fr', gridTemplateRows:'32px 1fr 24px', display:'grid', height:'100%'}}>
              {tickerOn && <Ticker/>}
              <div style={{gridArea:'rail'}}><Rail route={route} setRoute={setRoute}/></div>
              <div style={{gridArea:'main', overflowY:'auto', overflowX:'hidden'}}>{renderRoute()}</div>
              <StatusBar route={route} filterSport={filterSport}/>
            </div>
          </div>
        </div>
        <div>
          <div className="device-label">IPHONE 15 · 390 × 844</div>
          <div className="mobile-device">
            <MobileApp route={route} setRoute={setRoute} activeSlug={activeSlug} setActiveSlug={setActiveSlug} profileVariant={profileVariant}/>
          </div>
        </div>
        {tweaksOpen && <TweaksPanel {...{viewport,setViewport,accent,setAccent,density,setDensity,profileVariant,setProfileVariant,tickerOn,setTickerOn, route, setRoute, setTweaksOpen}}/>}
      </div>
    );
  }

  return (
    <div className="app" data-screen-label={`Desktop - ${route}`}>
      {tickerOn ? <Ticker/> : <div style={{gridArea:'ticker', borderBottom:'1px solid var(--line)'}}/>}
      <div style={{gridArea:'rail'}}><Rail route={route} setRoute={setRoute}/></div>
      <main className="main">{renderRoute()}</main>
      <StatusBar route={route} filterSport={filterSport}/>
      <CommandPalette open={cmdOpen} onClose={()=>setCmdOpen(false)} setRoute={setRoute} setActiveSlug={setActiveSlug} setFilterSport={setFilterSport}/>
      {tweaksOpen && <TweaksPanel {...{viewport,setViewport,accent,setAccent,density,setDensity,profileVariant,setProfileVariant,tickerOn,setTickerOn, route, setRoute, setTweaksOpen}}/>}

      {/* Floating hint - only visible briefly */}
      <CmdKHint onOpen={()=>setCmdOpen(true)}/>
    </div>
  );
};

// ----- Mobile App -----
const MobileApp = ({ route, setRoute, activeSlug, setActiveSlug, profileVariant }) => {
  const [q, setQ] = useState('');
  const athlete = AA.find(a => a.slug === activeSlug) || AA[0];

  return (
    <div className="mobile-frame">
      <div className="mobile-topbar">
        <div className="flex items-center gap-2">
          <span className="mono t10 u-wide" style={{fontWeight:700, color:'var(--red)'}}>TST</span>
          <span className="mono t10 dim">/ {route.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="dot green pulse"/>
          <span className="mono t10 dim">LIVE</span>
        </div>
      </div>
      <div className="mobile-scroll">
        {route === 'home' && <MobileHome setRoute={setRoute} setActiveSlug={setActiveSlug}/>}
        {route === 'roster' && <MobileRoster q={q} setQ={setQ} setRoute={setRoute} setActiveSlug={setActiveSlug}/>}
        {route === 'live' && <MobileLive setRoute={setRoute} setActiveSlug={setActiveSlug}/>}
        {route === 'profile' && <MobileProfile athlete={athlete} setRoute={setRoute}/>}
      </div>
      <div className="mobile-bottom">
        {[
          ['home','H','HUB'],
          ['roster','R','ROSTER'],
          ['live','L','LIVE'],
          ['profile','P','PLAYER'],
          ['cmd','⌘','CMD'],
        ].map(([id, g, label]) => (
          <button key={id} className={`mobile-nav ${route===id?'active':''}`} onClick={() => id!=='cmd' && setRoute(id)}>
            <span className="glyph">{g}</span>{label}
          </button>
        ))}
      </div>
    </div>
  );
};

const MobileHome = ({ setRoute, setActiveSlug }) => {
  const { ATHLETES: aa, HEADLINES: hh } = window.DATA;
  const { fmtMV } = window.HELPERS;
  return (
    <div>
      <div style={{padding:'14px 16px', borderBottom:'1px solid var(--line)'}}>
        <div className="mono t10 u-wide dim">COMMAND HUB</div>
        <div className="display" style={{fontSize:22, fontWeight:500, letterSpacing:'-.01em', marginTop:4}}>
          <span className="hot">Turkish Stars,</span><br/><span className="muted">abroad.</span>
        </div>
        <div className="flex gap-2 mt-3">
          <div className="chip red">TR:XI 246.5</div>
          <div className="chip green">+1.74%</div>
          <div className="live-pill">2 LIVE</div>
        </div>
      </div>
      <div style={{padding:14, borderBottom:'1px solid var(--line)'}}>
        <div className="mono t10 u-wide dim mb-2">MKT LEADERBOARD</div>
        {[...aa].sort((a,b)=>b.mv-a.mv).slice(0,5).map((a,i) => (
          <div key={a.id} onClick={()=>{setActiveSlug(a.slug); setRoute('profile');}}
            style={{display:'grid', gridTemplateColumns:'18px 32px 1fr auto', gap:10, padding:'8px 0', borderBottom:'1px solid var(--line)', alignItems:'center'}}>
            <span className="mono t10 dim">{i+1}</span>
            <span className="av" style={{backgroundImage:`url(${a.photo})`}}/>
            <div>
              <div className="mono t12" style={{fontWeight:700, textTransform:'uppercase'}}>{a.last}</div>
              <div className="mono t10 dim">{a.teamShort} · {a.pos}</div>
            </div>
            <div className="text-right">
              <div className="mono t12 tab" style={{fontWeight:700}}>{fmtMV(a.mv)}</div>
              <div className={`mono t10 tab ${a.mvDelta>0?'pos':a.mvDelta<0?'neg':'dim'}`}>
                {a.mvDelta>0?'+':''}{a.mvDelta}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{padding:14}}>
        <div className="mono t10 u-wide dim mb-2">WIRE</div>
        {hh.slice(0,6).map((h,i) => (
          <div key={i} style={{padding:'10px 0', borderBottom:'1px solid var(--line)'}}>
            <div className="flex gap-2 mb-1">
              <span className="mono t10 dim tab">{h.time}</span>
              <span className="mono t10 hot" style={{fontWeight:700}}>{h.tag}</span>
            </div>
            <div className="mono t11">{h.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MobileRoster = ({ q, setQ, setRoute, setActiveSlug }) => {
  const { ATHLETES: aa } = window.DATA;
  const { fmtMV } = window.HELPERS;
  const rows = q ? aa.filter(a => a.name.toLowerCase().includes(q.toLowerCase())) : aa;
  return (
    <div>
      <div style={{padding:10, borderBottom:'1px solid var(--line)'}}>
        <input className="input" placeholder="search roster" value={q} onChange={e=>setQ(e.target.value)} style={{width:'100%'}}/>
      </div>
      {rows.map(a => (
        <div key={a.id} onClick={()=>{setActiveSlug(a.slug); setRoute('profile');}}
          style={{display:'grid', gridTemplateColumns:'48px 1fr auto', gap:12, padding:12, borderBottom:'1px solid var(--line)', alignItems:'center'}}>
          <span className="av lg" style={{backgroundImage:`url(${a.photo})`}}/>
          <div>
            <div className="mono t12" style={{fontWeight:700, textTransform:'uppercase'}}>{a.last}</div>
            <div className="mono t10 dim">{a.teamShort} · {a.pos} · {a.leagueCode}</div>
            <div className="mono t10 mt-1 dim">{a.sport==='basketball'?`${a.season.ppg} PPG`:`${a.season.goals}G ${a.season.assists}A`} · {a.season.rating?.toFixed(2)}</div>
          </div>
          <div className="text-right">
            <div className="mono t12 tab" style={{fontWeight:700}}>{fmtMV(a.mv)}</div>
            <div className={`mono t10 tab ${a.mvDelta>0?'pos':a.mvDelta<0?'neg':'dim'}`}>{a.mvDelta>0?'+':''}{a.mvDelta}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const MobileLive = ({ setRoute, setActiveSlug }) => {
  const { ATHLETES: aa, TODAYS_MATCHES: tm } = window.DATA;
  return (
    <div>
      {tm.map(m => {
        const a = aa.find(x=>x.id===m.athleteId);
        return (
          <div key={m.athleteId} onClick={()=>{setActiveSlug(a.slug); setRoute('profile');}}
            style={{padding:12, borderBottom:'1px solid var(--line)'}}>
            <div className="flex items-center gap-2 mb-2">
              {m.status==='live' && <span className="live-pill">LIVE {m.minute?m.minute+"'":m.clock}</span>}
              {m.status==='upcoming' && <span className="chip" style={{fontSize:10}}>{m.kickoff}</span>}
              {m.status==='final' && <span className="chip filled-dark" style={{fontSize:10}}>FT</span>}
              <span className="chip" style={{fontSize:10}}>{m.compShort}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="av lg" style={{backgroundImage:`url(${a.photo})`}}/>
              <div className="flex-1">
                <div className="mono t12" style={{fontWeight:600}}>{a.teamShort} {m.home?'vs':'@'} {m.oppShort}</div>
                <div className="mono t10 dim">{a.last.toUpperCase()} · {a.pos}</div>
              </div>
              {m.status !== 'upcoming' && (
                <div className="mono tab" style={{fontSize:22, fontWeight:700}}>{m.scoreHome}-{m.scoreAway}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const MobileProfile = ({ athlete, setRoute }) => {
  const { fmtMV } = window.HELPERS;
  const isBasket = athlete.sport === 'basketball';
  return (
    <div>
      <div style={{position:'relative', height:240, overflow:'hidden'}}>
        <img src={athlete.action || athlete.photo} style={{width:'100%', height:'100%', objectFit:'cover'}}/>
        <div style={{position:'absolute', inset:0, background:'linear-gradient(180deg, transparent 40%, var(--bg))'}}/>
        <button className="btn ghost" onClick={()=>setRoute('roster')} style={{position:'absolute', top:10, left:10, padding:'4px 10px'}}>←</button>
        <div style={{position:'absolute', left:14, bottom:10}}>
          <div className="mono t10 u-wide dim">#{String(athlete.number).padStart(2,'0')} · {athlete.teamShort}</div>
          <div className="display" style={{fontSize:28, fontWeight:600, lineHeight:1}}>{athlete.name}</div>
        </div>
      </div>
      <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', borderBottom:'1px solid var(--line)'}}>
        {(isBasket ? [['PPG',athlete.season.ppg?.toFixed(1)], ['RPG',athlete.season.rpg?.toFixed(1)], ['MV',fmtMV(athlete.mv)]] :
          [['G',athlete.season.goals], ['A',athlete.season.assists], ['MV',fmtMV(athlete.mv)]]).map(([k,v],i)=>(
          <div key={k} style={{padding:12, borderRight:i<2?'1px solid var(--line)':'none'}}>
            <div className="mono t10 dim u-wide">{k}</div>
            <div className="mono tab" style={{fontSize:20, fontWeight:700}}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{padding:14}}>
        <div className="mono t10 dim u-wide mb-1">LAST MATCH</div>
        <div className="mono t12"><b>{athlete.lastMatch.result}</b> vs {athlete.lastMatch.opp}</div>
        <div className="mono t10 dim">{athlete.lastMatch.comp} · {athlete.lastMatch.date}</div>
        <div className="hr" style={{margin:'10px 0'}}/>
        <div className="serif" style={{fontStyle:'italic', fontSize:14, color:'var(--fg-2)'}}>"{athlete.storyline}"</div>
      </div>
    </div>
  );
};

// ----- Cmd-K hint -----
const CmdKHint = ({ onOpen }) => {
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('tst.cmdkhint')==='1');
  if (dismissed) return null;
  return (
    <div style={{position:'fixed', bottom:36, left:'50%', transform:'translateX(-50%)', zIndex:50}}>
      <div onClick={onOpen} style={{background:'var(--bg-1)', border:'1px solid var(--line-2)', padding:'8px 14px', display:'flex', alignItems:'center', gap:10, cursor:'pointer', fontFamily:'var(--mono)', fontSize:11}}>
        <span className="dim">Press</span>
        <span className="kbd">⌘</span><span className="kbd">K</span>
        <span className="dim">to open command palette</span>
        <button onClick={(e)=>{e.stopPropagation(); localStorage.setItem('tst.cmdkhint','1'); setDismissed(true);}} style={{background:'transparent', border:'none', color:'var(--fg-3)', cursor:'pointer', marginLeft:8}}>×</button>
      </div>
    </div>
  );
};

// ----- Tweaks panel -----
const TweaksPanel = ({ viewport, setViewport, accent, setAccent, density, setDensity, profileVariant, setProfileVariant, tickerOn, setTickerOn, route, setRoute, setTweaksOpen }) => (
  <div className="tweaks" data-screen-label="Tweaks">
    <div className="tweaks-header">
      <span>TWEAKS</span>
      <button onClick={()=>setTweaksOpen(false)} style={{background:'transparent', border:'none', color:'#fff', cursor:'pointer', fontSize:14}}>×</button>
    </div>
    <div className="tweaks-body">
      <div className="tweaks-row">
        <label>VIEWPORT</label>
        <div className="tweaks-opts">
          {['desktop','mobile','compare'].map(v => (
            <button key={v} className={`tweaks-opt ${viewport===v?'active':''}`} onClick={()=>setViewport(v)}>{v}</button>
          ))}
        </div>
      </div>
      <div className="tweaks-row">
        <label>ACCENT</label>
        <div className="tweaks-opts">
          {['red','cyan','amber'].map(c => (
            <button key={c} className={`tweaks-opt ${accent===c?'active':''}`} onClick={()=>setAccent(c)}>{c}</button>
          ))}
        </div>
      </div>
      <div className="tweaks-row">
        <label>PROFILE STYLE</label>
        <div className="tweaks-opts">
          {[['A','Editorial'],['B','Dossier'],['C','Card']].map(([v,l]) => (
            <button key={v} className={`tweaks-opt ${profileVariant===v?'active':''}`} onClick={()=>{setProfileVariant(v); setRoute('profile');}}>{l}</button>
          ))}
        </div>
      </div>
      <div className="tweaks-row">
        <label>TICKER</label>
        <div className="tweaks-opts">
          <button className={`tweaks-opt ${tickerOn?'active':''}`} onClick={()=>setTickerOn(true)}>on</button>
          <button className={`tweaks-opt ${!tickerOn?'active':''}`} onClick={()=>setTickerOn(false)}>off</button>
        </div>
      </div>
      <div className="tweaks-row">
        <label>ROUTE</label>
        <div className="tweaks-opts" style={{flexWrap:'wrap'}}>
          {[['home','hub'],['roster','roster'],['live','live'],['profile','player']].map(([r,l])=>(
            <button key={r} className={`tweaks-opt ${route===r?'active':''}`} onClick={()=>setRoute(r)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="mono t10 dim" style={{lineHeight:1.5, borderTop:'1px solid var(--line)', paddingTop:10}}>
        <div><span className="kbd">⌘K</span> or <span className="kbd">/</span> — command palette</div>
        <div><span className="kbd">1</span>-<span className="kbd">4</span> — jump routes</div>
      </div>
    </div>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
})();
