// ==================== ATOMS ====================
(function() {
const { useState, useEffect, useRef, useMemo } = React;
const { ATHLETES, TODAYS_MATCHES, HEADLINES, TICKER_ITEMS, LEAGUES } = window.DATA;
const { fmtDelta, fmtMV, statusColor, statusLabel } = window.HELPERS;

// Ticker
const Ticker = () => {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  const hh = String(t.getUTCHours()).padStart(2, '0');
  const mm = String(t.getUTCMinutes()).padStart(2, '0');
  const ss = String(t.getUTCSeconds()).padStart(2, '0');
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="ticker">
      <div className="ticker-brand">
        <span className="dot" style={{background:'#fff',width:6,height:6,borderRadius:0}}/>
        TST//TERMINAL
        <span style={{opacity:.6,fontWeight:400}}>v2.4</span>
      </div>
      <div className="ticker-stream">
        <div className="ticker-track">
          {items.map((it, i) => (
            <span key={i} className="ticker-item">
              <span className="sym">{it.sym}</span>
              <span style={{color:'#e8e8e8'}}>{it.val}</span>
              <span className="dim">{it.unit}</span>
              <span style={{color: it.delta>0?'var(--green)':it.delta<0?'var(--rose)':'var(--fg-3)'}}>
                {it.delta===0?'0.00%':fmtDelta(it.delta)}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="ticker-clock">
        <span>UTC</span>
        <span style={{color:'#e8e8e8'}}>{hh}:{mm}:{ss}</span>
      </div>
    </div>
  );
};

// Side rail
const Rail = ({ route, setRoute }) => {
  const items = [
    { id: 'home', glyph: 'H', label: 'HUB' },
    { id: 'roster', glyph: 'R', label: 'ROSTER' },
    { id: 'live', glyph: 'L', label: 'LIVE' },
    { id: 'profile', glyph: 'P', label: 'PLAYER' },
  ];
  return (
    <aside className="rail">
      {items.map(it => (
        <button key={it.id} className={`rail-btn ${route===it.id?'active':''}`} onClick={() => setRoute(it.id)}>
          <span className="glyph">{it.glyph}</span>
          <span>{it.label}</span>
        </button>
      ))}
      <div className="rail-spacer"/>
      <div className="rail-tag">TR<br/>XI</div>
    </aside>
  );
};

// Status bar
const StatusBar = ({ route, filterSport }) => (
  <div className="status">
    <span><span className="status-dot"/> FEED LIVE</span>
    <span className="sep">│</span>
    <span>{ATHLETES.length} ATHLETES TRACKED</span>
    <span className="sep">│</span>
    <span>{TODAYS_MATCHES.filter(m=>m.status==='live').length} LIVE · {TODAYS_MATCHES.filter(m=>m.status==='upcoming').length} UPCOMING</span>
    <span className="sep">│</span>
    <span>ROUTE: /{route.toUpperCase()}</span>
    <span className="sep">│</span>
    <span>SPORT: {filterSport.toUpperCase()}</span>
    <span style={{marginLeft:'auto'}}>PRESS <span className="kbd">?</span> FOR HELP</span>
  </div>
);

// Panel
const Panel = ({ id, title, right, children, flush, style }) => (
  <div className="panel" style={style}>
    <div className="panel-header">
      <div className="panel-title">
        <span className="id-num">[{String(id).padStart(2,'0')}]</span>
        <span>{title}</span>
      </div>
      {right}
    </div>
    <div className={`panel-body ${flush?'flush':''}`}>{children}</div>
  </div>
);

// Form pill (WLDWW)
const FormPills = ({ form, size='sm' }) => (
  <span className="flex gap-1">
    {form.map((r,i) => (
      <span key={i} style={{
        display:'inline-flex', alignItems:'center', justifyContent:'center',
        width: size==='lg'?22:16, height: size==='lg'?22:16,
        fontFamily:'var(--mono)', fontSize: size==='lg'?10:9, fontWeight:700,
        color:'#fff',
        background: r==='W'?'var(--green-dim)':r==='L'?'#5a0f0f':'var(--bg-3)',
        borderLeft: `2px solid ${r==='W'?'var(--green)':r==='L'?'var(--rose)':'var(--fg-3)'}`,
      }}>{r}</span>
    ))}
  </span>
);

// Sparkline
const Spark = ({ data, color='var(--cyan)', height=32, area=false }) => {
  if (!data || data.length===0) return null;
  const w = 100, h = height;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v,i) => [(i/(data.length-1))*w, h - ((v-min)/(max-min||1))*(h-4) - 2]);
  const d = pts.map((p,i)=>(i===0?'M':'L')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const areaD = d + ` L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="spark" style={{height}}>
      {area && <path d={areaD} fill={color} fillOpacity="0.12"/>}
      <path d={d} fill="none" stroke={color} strokeWidth="1.5"/>
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="1.8" fill={color}/>
    </svg>
  );
};

// Athlete avatar with fallback monogram
const Avatar = ({ athlete, size='md' }) => {
  const cls = size==='xxl'?'av xxl':size==='xl'?'av xl':size==='lg'?'av lg':'av';
  return (
    <span className={cls} style={{backgroundImage:`url(${athlete.photo})`}} title={athlete.name}/>
  );
};

// Athlete index row (for ticker-style leaderboards)
const AthleteRow = ({ athlete, onClick, compact }) => {
  const delta = athlete.mvDelta || 0;
  return (
    <div onClick={onClick} style={{
      display:'grid',
      gridTemplateColumns: compact?'20px 28px 1fr auto':'28px 36px 1fr auto auto',
      alignItems:'center', gap:10,
      padding:'8px 12px', cursor:'pointer',
      borderBottom:'1px solid var(--line)',
      transition:'background .1s',
    }}
    onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
      <span className="mono dim t11">#{String(athlete.number||'-').padStart(2,'0')}</span>
      <Avatar athlete={athlete} size="sm"/>
      <div style={{minWidth:0}}>
        <div className="mono t12" style={{fontWeight:600, overflow:'hidden', textOverflow:'ellipsis'}}>{athlete.name.toUpperCase()}</div>
        <div className="mono dim t10 u-tight">{athlete.team} · {athlete.pos}</div>
      </div>
      {!compact && <span className={`dot ${statusColor(athlete.status)}`}/>}
      {athlete.sport==='basketball' ? (
        <div className="mono tab t12 text-right">
          <div style={{fontWeight:700}}>{athlete.season.ppg?.toFixed(1)} <span className="dim t10">PPG</span></div>
          <div className="dim t10">PER {athlete.season.per?.toFixed(1)}</div>
        </div>
      ) : (
        <div className="mono tab t12 text-right">
          <div style={{fontWeight:700}}>{fmtMV(athlete.mv)}</div>
          <div className={delta>0?'pos':delta<0?'neg':'dim'} style={{fontSize:10}}>
            {delta>0?'▲':delta<0?'▼':'·'} {delta>=0?'+':''}{delta.toFixed(1)}
          </div>
        </div>
      )}
    </div>
  );
};

// Command palette
const CommandPalette = ({ open, onClose, setRoute, setActiveSlug, setFilterSport }) => {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  useEffect(() => { if (open && inputRef.current) inputRef.current.focus(); }, [open]);
  if (!open) return null;
  const commands = [
    { key: 'go hub', label: 'Go → Command Hub', action: () => setRoute('home') },
    { key: 'go roster', label: 'Go → Roster', action: () => setRoute('roster') },
    { key: 'go live', label: 'Go → Live Feed', action: () => setRoute('live') },
    { key: 'filter football', label: 'Filter: Football only', action: () => setFilterSport('football') },
    { key: 'filter basketball', label: 'Filter: Basketball only', action: () => setFilterSport('basketball') },
    { key: 'filter all', label: 'Filter: All sports', action: () => setFilterSport('all') },
    ...ATHLETES.map(a => ({
      key: a.name.toLowerCase(),
      label: `Open profile: ${a.name} — ${a.team}`,
      action: () => { setActiveSlug(a.slug); setRoute('profile'); },
      athlete: a,
    })),
  ];
  const filtered = q ? commands.filter(c => c.key.includes(q.toLowerCase()) || c.label.toLowerCase().includes(q.toLowerCase())) : commands;
  const onPick = (c) => { c.action(); onClose(); setQ(''); };
  return (
    <div className="cmdk-scrim" onClick={onClose}>
      <div className="cmdk" onClick={e=>e.stopPropagation()}>
        <div style={{padding:'12px 16px', borderBottom:'1px solid var(--line)', display:'flex', alignItems:'center', gap:10}}>
          <span className="hot mono t12" style={{fontWeight:700}}>›</span>
          <input ref={inputRef} className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="search athletes, go routes, filter…"
            style={{flex:1, border:'none', background:'transparent', fontSize:14, padding:0}}/>
          <span className="dim mono t10">ESC</span>
        </div>
        <div style={{maxHeight:'50vh', overflow:'auto'}}>
          {filtered.slice(0,10).map((c,i) => (
            <div key={i} onClick={()=>onPick(c)} style={{
              padding:'10px 16px', cursor:'pointer',
              display:'flex', alignItems:'center', gap:12,
              borderBottom:'1px solid var(--line)',
            }}
            onMouseEnter={e=>e.currentTarget.style.background='var(--bg-2)'}
            onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              {c.athlete ? <Avatar athlete={c.athlete}/> : <span className="mono dim" style={{width:28, textAlign:'center'}}>›</span>}
              <span className="mono t12">{c.label}</span>
            </div>
          ))}
        </div>
        <div style={{padding:'6px 16px', display:'flex', gap:14, borderTop:'1px solid var(--line)', color:'var(--fg-3)'}} className="mono t10 u">
          <span><span className="kbd">↑↓</span> nav</span>
          <span><span className="kbd">⏎</span> go</span>
          <span><span className="kbd">ESC</span> close</span>
          <span style={{marginLeft:'auto'}}><span className="kbd">⌘K</span> toggle</span>
        </div>
      </div>
    </div>
  );
};

// Crescent-star logo glyph
const TstGlyph = ({ size=24, color='var(--red)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display:'inline-block'}}>
    <circle cx="9" cy="12" r="7" fill={color}/>
    <circle cx="11" cy="12" r="6" fill="var(--bg)"/>
    <polygon points="17,8 18,11.2 21.5,11.2 18.75,13.3 19.75,16.5 17,14.5 14.25,16.5 15.25,13.3 12.5,11.2 16,11.2" fill={color}/>
  </svg>
);

window.ATOMS = { Ticker, Rail, StatusBar, Panel, FormPills, Spark, Avatar, AthleteRow, CommandPalette, TstGlyph };
})();
