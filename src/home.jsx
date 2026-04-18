// ==================== HOME / HUB ====================
(function() {
const { useState, useEffect, useRef } = React;
const { Panel: PanelH, AthleteRow: AthleteRowH, FormPills: FormPillsH, Spark: SparkH, Avatar: AvatarH, TstGlyph } = window.ATOMS;
const { ATHLETES: AH, TODAYS_MATCHES: TMH, HEADLINES: HLH, LEAGUES: LGH } = window.DATA;
const { fmtMV: fmtMVH } = window.HELPERS;

const Home = ({ setRoute, setActiveSlug, setFilterSport }) => {
  // Live match ticker (Arda's match), tick every few seconds
  const [liveMin, setLiveMin] = useState(67);
  const [liveScore, setLiveScore] = useState([2, 1]);
  const [flash, setFlash] = useState(null);
  useEffect(() => {
    const i = setInterval(() => {
      setLiveMin(m => Math.min(m + 1, 90));
      // occasionally flash
      if (Math.random() < 0.15) {
        setFlash('up');
        setTimeout(() => setFlash(null), 1200);
      }
    }, 4000);
    return () => clearInterval(i);
  }, []);

  const gotoProfile = (slug) => { setActiveSlug(slug); setRoute('profile'); };

  const topByMV = [...AH].filter(a => a.sport==='football').sort((a,b)=>b.mv-a.mv).slice(0,6);
  const topMovers = [...AH].filter(a=>a.mvDelta!==0).sort((a,b)=>Math.abs(b.mvDelta)-Math.abs(a.mvDelta)).slice(0,5);
  const totalMV = AH.filter(a=>a.sport==='football').reduce((s,a)=>s+a.mv,0);
  const arda = AH.find(a=>a.id==='arda-guler');

  return (
    <div style={{padding:16}}>
      {/* Top row: greeting + KPI strip */}
      <div style={{display:'grid', gridTemplateColumns:'1.4fr 1fr 1fr 1fr 1fr', gap:12, marginBottom:12}}>
        <div className="panel" style={{padding:'14px 18px'}}>
          <div className="mono dim t10 u-wide mb-1">TST // COMMAND HUB</div>
          <div className="display" style={{fontSize:22, fontWeight:500, letterSpacing:'-.01em'}}>
            <span className="hot">Turkish Stars,</span> <span className="muted">abroad.</span>
          </div>
          <div className="mono t11 dim mt-2">
            MON 18 APR · WK 16 · {AH.length} ATHLETES · {LGH.length} LEAGUES · UP <span className="pos">+1.74%</span>
          </div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">TR:XI INDEX</div>
          <div className="mono" style={{fontSize:28, fontWeight:700, marginTop:2}} className="tab">246.5</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="pos mono t11 tab">▲ +4.25</span>
            <span className="dim mono t10">+1.74% YTD</span>
          </div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">TOTAL VALUE</div>
          <div className="mono tab" style={{fontSize:28, fontWeight:700, marginTop:2}}>€{totalMV.toFixed(0)}M</div>
          <div className="dim mono t10 mt-1">9 footballers · 1 NBA</div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">LIVE NOW</div>
          <div className="flex items-baseline gap-2" style={{marginTop:2}}>
            <div className="mono tab hot" style={{fontSize:28, fontWeight:700}}>2</div>
            <span className="live-pill">LIVE</span>
          </div>
          <div className="dim mono t10 mt-1">ARDA · ALPEREN</div>
        </div>
        <div className="panel" style={{padding:'10px 14px'}}>
          <div className="mono dim t10 u-wide">INJURIES</div>
          <div className="mono tab" style={{fontSize:28, fontWeight:700, marginTop:2, color:'var(--amber)'}}>1</div>
          <div className="dim mono t10 mt-1">ÜNAL · Out (ACL)</div>
        </div>
      </div>

      {/* Main grid */}
      <div style={{display:'grid', gridTemplateColumns:'1.5fr 1fr 1fr', gap:12}}>
        {/* LIVE MATCH SPOTLIGHT — Arda's match */}
        <PanelH id={1} title="LIVE SPOTLIGHT / MADRID vs ATLÉTICO" right={<span className="live-pill">LIVE · {liveMin}'</span>}>
          <div onClick={() => gotoProfile('arda-guler')} style={{cursor:'pointer', display:'grid', gridTemplateColumns:'180px 1fr', gap:16, alignItems:'center'}}>
            <div style={{position:'relative', aspectRatio:'3/4', overflow:'hidden', background:'var(--bg-2)'}}>
              <img src={arda.action} style={{width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(.1) contrast(1.05)'}}/>
              <div style={{position:'absolute', bottom:0, left:0, right:0, padding:8, background:'linear-gradient(transparent, rgba(0,0,0,.9))'}}>
                <div className="mono t10 u-tight" style={{color:'#fff'}}>{arda.lastMatch.comp}</div>
                <div className="display" style={{fontSize:18, fontWeight:600, color:'#fff'}}>ARDA GÜLER</div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="chip red">LALIGA</span>
                <span className="mono t11 dim">ESTADIO SANTIAGO BERNABÉU · MADRID</span>
              </div>
              <div className="flex items-baseline gap-4 mt-2">
                <div className="flex-1">
                  <div className="mono t11 dim u-tight mb-1">HOME</div>
                  <div className="display" style={{fontSize:20, fontWeight:600}}>Real Madrid</div>
                  <div className={`mono tab ${flash==='up'?'flash-up':''}`} style={{fontSize:54, fontWeight:700, lineHeight:1, color:'var(--fg)'}}>{liveScore[0]}</div>
                </div>
                <div className="display dim" style={{fontSize:18}}>·</div>
                <div className="flex-1 text-right">
                  <div className="mono t11 dim u-tight mb-1">AWAY</div>
                  <div className="display" style={{fontSize:20, fontWeight:600}}>Atlético</div>
                  <div className="mono tab" style={{fontSize:54, fontWeight:700, lineHeight:1, color:'var(--fg-3)'}}>{liveScore[1]}</div>
                </div>
              </div>
              <div className="hr" style={{margin:'14px 0 10px'}}/>
              <div className="flex items-center justify-between">
                <div className="mono t11">
                  <span className="dim">ARDA:</span> <span style={{fontWeight:700}}>0G · 1A · 7.9 R</span>
                </div>
                <div className="mono t11 dim">67'</div>
              </div>
              {/* mini timeline */}
              <div style={{marginTop:10, display:'flex', gap:2, alignItems:'center'}}>
                {Array.from({length:45}).map((_,i) => {
                  const min = i*2;
                  const passed = min <= liveMin;
                  const event = [23,41,58,62].includes(min);
                  return <div key={i} style={{
                    flex:1, height: event?14:5,
                    background: event ? (min<=liveMin?'var(--red)':'var(--line-2)') : (passed?'var(--line-2)':'var(--bg-3)'),
                  }}/>;
                })}
              </div>
              <div className="mono t10 dim flex justify-between mt-1">
                <span>0'</span><span>45'</span><span>90'</span>
              </div>
            </div>
          </div>
        </PanelH>

        {/* LEADERBOARD: Market value top */}
        <PanelH id={2} title="MKT LEADERBOARD" right={<span className="mono dim t10">€M · YTD</span>}>
          <div style={{margin:-12}}>
            {topByMV.map((a,i) => (
              <div key={a.id} onClick={()=>gotoProfile(a.slug)} style={{
                display:'grid', gridTemplateColumns:'18px 32px 1fr auto', gap:10, alignItems:'center',
                padding:'8px 12px', cursor:'pointer', borderBottom:'1px solid var(--line)',
              }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                 onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <span className="mono dim t10 tab">{String(i+1).padStart(2,'0')}</span>
                <AvatarH athlete={a}/>
                <div style={{minWidth:0}}>
                  <div className="mono t11" style={{fontWeight:600, textTransform:'uppercase'}}>{a.last.toUpperCase()}, {a.first.substring(0,1)}.</div>
                  <div className="dim mono t10">{a.teamShort} · {a.pos}</div>
                </div>
                <div className="text-right">
                  <div className="mono tab t12" style={{fontWeight:700}}>{fmtMVH(a.mv)}</div>
                  <div className={`mono tab t10 ${a.mvDelta>0?'pos':a.mvDelta<0?'neg':'dim'}`}>
                    {a.mvDelta>0?'▲':a.mvDelta<0?'▼':'·'} {a.mvDelta>=0?'+':''}{a.mvDelta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </PanelH>

        {/* LEAGUES MAP */}
        <PanelH id={3} title="LEAGUES DISTRIBUTION">
          <div style={{display:'flex', flexDirection:'column', gap:10}}>
            {LGH.map(l => {
              const pct = (l.count / AH.length) * 100;
              return (
                <div key={l.code}>
                  <div className="flex justify-between items-baseline mb-1">
                    <div className="mono t11">
                      <span className="hot" style={{fontWeight:700}}>{l.code}</span> <span className="dim">/ {l.name}</span>
                    </div>
                    <div className="mono tab t11">{l.count}</div>
                  </div>
                  <div style={{height:4, background:'var(--bg-3)', position:'relative'}}>
                    <div style={{position:'absolute', left:0, top:0, bottom:0, width:`${pct}%`, background:'var(--red)'}}/>
                  </div>
                </div>
              );
            })}
          </div>
        </PanelH>

        {/* NEWS WIRE */}
        <PanelH id={4} title="WIRE / ALL-SOURCES" right={<span className="chip green"><span className="dot green pulse"/>LIVE FEED</span>}>
          <div style={{margin:-12, maxHeight:340, overflowY:'auto'}}>
            {HLH.map((h, i) => {
              const color = h.priority==='hot'?'var(--red)':h.priority==='high'?'var(--red)':h.priority==='amber'?'var(--amber)':h.priority==='up'?'var(--green)':'var(--fg-3)';
              const ath = h.athlete ? AH.find(a=>a.id===h.athlete) : null;
              return (
                <div key={i} onClick={()=>ath&&gotoProfile(ath.slug)} style={{
                  display:'grid', gridTemplateColumns:'42px 60px 1fr 50px', gap:8, alignItems:'start',
                  padding:'8px 12px', borderBottom:'1px solid var(--line)',
                  cursor: ath?'pointer':'default',
                }} onMouseEnter={e=>ath&&(e.currentTarget.style.background='var(--bg-1)')}
                   onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <span className="mono t10 dim tab">{h.time}</span>
                  <span className="mono t10" style={{color, fontWeight:700, letterSpacing:'.1em'}}>{h.tag}</span>
                  <div className="mono t11" style={{lineHeight:1.45}}>
                    {h.priority==='hot' && <span className="dot red pulse" style={{marginRight:6, verticalAlign:'middle'}}/>}
                    {h.text}
                  </div>
                  <span className="mono t10 dim text-right u-tight">{h.src}</span>
                </div>
              );
            })}
          </div>
        </PanelH>

        {/* MOVERS */}
        <PanelH id={5} title="TOP MOVERS / 90D">
          <div style={{margin:-12}}>
            {topMovers.map(a => (
              <div key={a.id} onClick={()=>gotoProfile(a.slug)} style={{
                display:'grid', gridTemplateColumns:'32px 1fr 80px auto', gap:10, alignItems:'center',
                padding:'10px 12px', cursor:'pointer', borderBottom:'1px solid var(--line)',
              }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                 onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <AvatarH athlete={a}/>
                <div>
                  <div className="mono t11" style={{fontWeight:600, textTransform:'uppercase'}}>{a.last.toUpperCase()}</div>
                  <div className="dim mono t10">{a.teamShort}</div>
                </div>
                <div style={{width:60, height:24}}><SparkH data={a.mvHist} color={a.mvDelta>0?'var(--green)':'var(--rose)'} height={24} area/></div>
                <div className={`mono tab t12 text-right ${a.mvDelta>0?'pos':'neg'}`} style={{fontWeight:700}}>
                  {a.mvDelta>0?'+':''}{a.mvDelta}
                </div>
              </div>
            ))}
          </div>
        </PanelH>

        {/* FIXTURES TODAY */}
        <PanelH id={6} title="FIXTURES / TODAY">
          <div style={{margin:-12}}>
            {TMH.slice(0,6).map((m,i) => {
              const a = AH.find(x=>x.id===m.athleteId);
              return (
                <div key={i} onClick={()=>gotoProfile(a.slug)} style={{
                  display:'grid', gridTemplateColumns:'auto 28px 1fr 60px', gap:10, alignItems:'center',
                  padding:'8px 12px', borderBottom:'1px solid var(--line)', cursor:'pointer',
                }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                   onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <span style={{width:40}}>
                    {m.status==='live' ? <span className="live-pill">LIVE</span>
                      : m.status==='final' ? <span className="chip filled-dark" style={{fontSize:9}}>FT</span>
                      : <span className="mono tab t10 dim">{m.kickoff}</span>}
                  </span>
                  <AvatarH athlete={a}/>
                  <div className="mono t11">
                    <span style={{fontWeight:600}}>{a.last.toUpperCase()}</span>
                    <span className="dim"> {m.home?'vs':'@'} {m.oppShort}</span>
                  </div>
                  <div className="mono tab t11 text-right" style={{fontWeight:700}}>
                    {m.status!=='upcoming' && (
                      <span className={m.status==='live'?'hot':''}>{m.scoreHome}-{m.scoreAway}</span>
                    )}
                    {m.status==='live' && <div className="mono t10 dim">{m.minute?m.minute+"'":m.period+' '+m.clock}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </PanelH>
      </div>

      {/* Bottom strip: all athletes mini */}
      <div className="mt-3">
        <PanelH id={7} title="ROSTER / ALL TRACKED">
          <div style={{display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:1, margin:-12, background:'var(--line)'}}>
            {AH.map(a => (
              <div key={a.id} onClick={()=>gotoProfile(a.slug)} style={{
                background:'var(--bg)', padding:'10px 12px', cursor:'pointer',
                display:'flex', alignItems:'center', gap:10,
              }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                 onMouseLeave={e=>e.currentTarget.style.background='var(--bg)'}>
                <AvatarH athlete={a}/>
                <div style={{flex:1, minWidth:0}}>
                  <div className="mono t11" style={{fontWeight:600, textTransform:'uppercase', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                    {a.last}
                  </div>
                  <div className="dim mono t10 u-tight">{a.teamShort} · {a.pos} · {a.status==='fit'?'FIT':statusLabelH(a.status)}</div>
                </div>
                <span className={`dot ${statusColorH(a.status)}`}/>
              </div>
            ))}
          </div>
        </PanelH>
      </div>
    </div>
  );
};

const statusLabelH = (s) => s==='fit'?'FIT':s==='questionable'?'DBT':'OUT';
const statusColorH = (s) => s==='fit'?'green':s==='questionable'?'amber':'red';

window.PAGES = window.PAGES || {};
window.PAGES.Home = Home;
})();
