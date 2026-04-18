// ==================== LIVE FEED ====================
(function() {
const { useState, useEffect, useRef } = React;
const { Panel: PanelL, Avatar: AvatarL, FormPills: FormPillsL } = window.ATOMS;
const { ATHLETES: AL, TODAYS_MATCHES: TML, HEADLINES: HL } = window.DATA;

const Live = ({ setRoute, setActiveSlug }) => {
  // Simulate live ticks
  const [state, setState] = useState(() => TML.map(m => ({...m})));
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setState(ss => ss.map(m => {
        if (m.status !== 'live') return m;
        const newM = {...m};
        if (m.minute) newM.minute = Math.min(m.minute + 1, 90);
        if (m.clock) {
          const [mm, sec] = m.clock.split(':').map(Number);
          let nsec = sec - 12;
          let nmm = mm;
          if (nsec < 0) { nsec += 60; nmm -= 1; }
          if (nmm < 0) { nmm = 12; nsec = 0; }
          newM.clock = `${nmm}:${String(nsec).padStart(2,'0')}`;
        }
        // random stat bumps for basketball
        if (m.athleteId === 'alperen-sengun' && m.liveStats && Math.random() < 0.25) {
          const bump = Math.random();
          const ls = {...m.liveStats};
          if (bump < 0.5) { ls.pts += 2; newM.scoreHome += 2; }
          else if (bump < 0.7) { ls.reb += 1; }
          else { ls.ast += 1; newM.scoreHome += 2; }
          newM.liveStats = ls;
          setEvents(e => [{time: new Date().toTimeString().slice(0,5), text: `ŞENGÜN: ${bump<0.5?'2PT':bump<0.7?'REB':'AST'} — ${ls.pts}/${ls.reb}/${ls.ast}`}, ...e].slice(0, 20));
        }
        return newM;
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const gotoProfile = (slug) => { setActiveSlug(slug); setRoute('profile'); };

  const live = state.filter(m => m.status === 'live');
  const upcoming = state.filter(m => m.status === 'upcoming');
  const finals = state.filter(m => m.status === 'final');

  return (
    <div style={{padding:16}}>
      {/* Header */}
      <div style={{display:'grid', gridTemplateColumns:'1.6fr 1fr 1fr 1fr', gap:12, marginBottom:12}}>
        <div className="panel" style={{padding:'14px 18px'}}>
          <div className="mono dim t10 u-wide mb-1">LIVE // TODAY</div>
          <div className="display" style={{fontSize:22, fontWeight:500, letterSpacing:'-.01em'}}>
            <span className="hot">{live.length} live</span> <span className="muted">/ {upcoming.length} upcoming / {finals.length} final</span>
          </div>
          <div className="mono t11 dim mt-1">MON 18 APR · ALL MATCHES WITH TRACKED ATHLETES</div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">LIVE</div>
          <div className="flex items-baseline gap-2" style={{marginTop:2}}>
            <div className="mono tab hot" style={{fontSize:28, fontWeight:700}}>{live.length}</div>
            <span className="live-pill">ON AIR</span>
          </div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">NEXT</div>
          <div className="mono tab" style={{fontSize:28, fontWeight:700}}>
            {upcoming[0]?.kickoff || '—'}
          </div>
          <div className="dim mono t10 mt-1">
            {upcoming[0] ? AL.find(a=>a.id===upcoming[0].athleteId)?.last.toUpperCase() : ''}
          </div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">EVENTS / TICK</div>
          <div className="mono tab" style={{fontSize:28, fontWeight:700}}>{events.length}</div>
          <div className="dim mono t10 mt-1">IN THIS SESSION</div>
        </div>
      </div>

      {/* Live matches — big cards */}
      {live.length > 0 && (
        <div style={{marginBottom:12}}>
          <div className="mono t11 dim u-wide mb-2">▍LIVE NOW</div>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
            {live.map(m => {
              const a = AL.find(x => x.id === m.athleteId);
              return <LiveMatchCard key={m.athleteId} match={m} athlete={a} onClick={()=>gotoProfile(a.slug)}/>;
            })}
          </div>
        </div>
      )}

      {/* Two-column bottom */}
      <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:12}}>
        <div style={{display:'flex', flexDirection:'column', gap:12}}>
          <PanelL id={1} title="UPCOMING / TODAY">
            <div style={{margin:-12}}>
              {upcoming.map(m => {
                const a = AL.find(x=>x.id===m.athleteId);
                return (
                  <div key={m.athleteId} onClick={()=>gotoProfile(a.slug)} style={{
                    display:'grid', gridTemplateColumns:'60px 40px 1fr auto', gap:12, alignItems:'center',
                    padding:'12px 16px', borderBottom:'1px solid var(--line)', cursor:'pointer'
                  }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                     onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <span className="mono tab" style={{fontWeight:700, fontSize:16}}>{m.kickoff}</span>
                    <AvatarL athlete={a} size="md"/>
                    <div>
                      <div className="mono t12" style={{fontWeight:600, textTransform:'uppercase'}}>{a.last} ({a.teamShort}) <span className="dim">{m.home?'vs':'@'} {m.oppShort}</span></div>
                      <div className="dim mono t10">{m.comp} · {a.league}</div>
                    </div>
                    <span className="chip">{m.compShort}</span>
                  </div>
                );
              })}
            </div>
          </PanelL>

          <PanelL id={2} title="FINAL / TODAY">
            <div style={{margin:-12}}>
              {finals.map(m => {
                const a = AL.find(x=>x.id===m.athleteId);
                return (
                  <div key={m.athleteId} onClick={()=>gotoProfile(a.slug)} style={{
                    display:'grid', gridTemplateColumns:'60px 40px 1fr auto', gap:12, alignItems:'center',
                    padding:'12px 16px', borderBottom:'1px solid var(--line)', cursor:'pointer'
                  }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                     onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <span className="chip filled-dark" style={{fontSize:10}}>FT</span>
                    <AvatarL athlete={a} size="md"/>
                    <div>
                      <div className="mono t12" style={{fontWeight:600, textTransform:'uppercase'}}>
                        {a.last} <span className="dim">{m.home?'vs':'@'} {m.oppShort}</span> · <span style={{color: m.scoreHome>m.scoreAway?'var(--green)':'var(--rose)'}}>{m.scoreHome}-{m.scoreAway}</span>
                      </div>
                      <div className="dim mono t10">{m.statLine}</div>
                    </div>
                    <span className="chip">{m.compShort}</span>
                  </div>
                );
              })}
            </div>
          </PanelL>
        </div>

        {/* Event stream */}
        <PanelL id={3} title="EVENT STREAM" right={<span className="chip green"><span className="dot green pulse"/>LIVE</span>}>
          <div style={{margin:-12, maxHeight:500, overflowY:'auto'}}>
            {events.length === 0 && (
              <div className="mono t11 dim" style={{padding:16, textAlign:'center'}}>
                <span className="blink">▋</span> Awaiting events…
              </div>
            )}
            {events.map((e, i) => (
              <div key={i} style={{padding:'10px 14px', borderBottom:'1px solid var(--line)', background: i===0?'rgba(227,10,23,.04)':'transparent'}}>
                <div className="flex gap-2">
                  <span className="mono t10 dim tab">{e.time}</span>
                  <span className="mono t11" style={{fontWeight:500}}>{e.text}</span>
                </div>
              </div>
            ))}
            {/* Also pull headlines */}
            <div className="mono t10 dim u-wide" style={{padding:'8px 14px', borderBottom:'1px solid var(--line)', background:'var(--bg-1)'}}>WIRE BACKFILL</div>
            {HL.slice(0,6).map((h,i) => (
              <div key={i} style={{padding:'8px 14px', borderBottom:'1px solid var(--line)'}}>
                <div className="flex gap-2 mb-1">
                  <span className="mono t10 dim tab">{h.time}</span>
                  <span className="mono t10 hot" style={{fontWeight:700}}>{h.tag}</span>
                </div>
                <div className="mono t11">{h.text}</div>
              </div>
            ))}
          </div>
        </PanelL>
      </div>
    </div>
  );
};

const LiveMatchCard = ({ match, athlete, onClick }) => {
  const isBasket = athlete.sport === 'basketball';
  const [flash, setFlash] = useState(false);
  const prevScore = useRef(match.scoreHome);
  useEffect(() => {
    if (prevScore.current !== match.scoreHome) {
      setFlash(true);
      setTimeout(() => setFlash(false), 1000);
      prevScore.current = match.scoreHome;
    }
  }, [match.scoreHome]);

  return (
    <div className="panel" onClick={onClick} style={{cursor:'pointer', overflow:'hidden'}}>
      <div style={{display:'grid', gridTemplateColumns:'140px 1fr', gap:0}}>
        <div style={{aspectRatio:'3/4', background:`url(${athlete.action}) center/cover`, position:'relative'}}>
          <div style={{position:'absolute', inset:0, background:'linear-gradient(135deg, transparent 50%, var(--bg))'}}/>
          <div style={{position:'absolute', top:8, left:8}}>
            <span className="live-pill">LIVE</span>
          </div>
        </div>
        <div style={{padding:14, display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="chip red" style={{fontSize:9}}>{match.compShort}</span>
              <span className="mono t10 dim">{isBasket? `${match.period} · ${match.clock}` : `${match.minute}'`}</span>
            </div>
            <div className="display" style={{fontSize:18, fontWeight:600, lineHeight:1.1}}>
              {athlete.team} <span className="dim" style={{fontWeight:400}}>{match.home?'vs':'@'}</span> {match.opp}
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-3 mt-2">
              <div className={`mono tab ${flash?'flash-up':''}`} style={{fontSize:48, fontWeight:700, lineHeight:1}}>
                {match.scoreHome}
              </div>
              <div className="display dim" style={{fontSize:16}}>·</div>
              <div className="mono tab dim" style={{fontSize:48, fontWeight:700, lineHeight:1}}>
                {match.scoreAway}
              </div>
            </div>
          </div>
          <div className="hr mt-2"/>
          <div className="mono t11 mt-2">
            <span className="dim">{athlete.last.toUpperCase()}:</span>{' '}
            {isBasket
              ? <>{match.liveStats.pts} PTS · {match.liveStats.reb} REB · {match.liveStats.ast} AST · {match.liveStats.fg}</>
              : <>0G · 1A · 7.9 R</>}
          </div>
          {match.events && (
            <div className="mono t10 dim mt-1 u-tight" style={{whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>
              {match.events[match.events.length-1]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

window.PAGES = window.PAGES || {};
window.PAGES.Live = Live;
})();
