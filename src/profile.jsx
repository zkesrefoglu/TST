// ==================== ATHLETE PROFILE ====================
(function() {
const { useState, useEffect, useRef } = React;
const { Panel: PanelP, Avatar: AvatarP, FormPills: FormPillsP, Spark: SparkP, TstGlyph: TstGlyphP } = window.ATOMS;
const { ATHLETES: AP, TODAYS_MATCHES: TMP, HEADLINES: HP } = window.DATA;
const { fmtMV: fmtMVP, statusLabel: statusLabelP } = window.HELPERS;
const { MVChart, RatingBars, NBAGameChart, RadarChart, Heatmap } = window.CHARTS;

const Profile = ({ slug, setRoute, setActiveSlug, variant = 'A' }) => {
  const athlete = AP.find(a => a.slug === slug) || AP[0];
  const isBasket = athlete.sport === 'basketball';
  const liveMatch = TMP.find(m => m.athleteId === athlete.id && m.status === 'live');
  const relatedNews = HP.filter(h => h.athlete === athlete.id).slice(0, 5);
  const otherAthletes = AP.filter(a => a.id !== athlete.id);

  // Mock radar stats
  const radar = isBasket ? [
    { label: 'SCORE', value: 92 },
    { label: 'REB', value: 88 },
    { label: 'AST', value: 72 },
    { label: 'DEF', value: 68 },
    { label: 'IQ', value: 90 },
    { label: 'MOVE', value: 75 },
  ] : athlete.pos === 'CB' ? [
    { label: 'AERIAL', value: 92 },
    { label: 'TACK', value: 84 },
    { label: 'INTR', value: 78 },
    { label: 'POS', value: 85 },
    { label: 'PASS', value: 66 },
    { label: 'PHYS', value: 88 },
  ] : athlete.pos === 'GK' ? [
    { label: 'REFLX', value: 88 },
    { label: 'CMD', value: 72 },
    { label: 'KICK', value: 84 },
    { label: '1V1', value: 86 },
    { label: 'AIR', value: 74 },
    { label: 'DIST', value: 80 },
  ] : [
    { label: 'SHOT', value: 78 },
    { label: 'PASS', value: 86 },
    { label: 'DRIB', value: 82 },
    { label: 'DEF', value: 52 },
    { label: 'VIS', value: 90 },
    { label: 'SET', value: athlete.id==='arda-guler'?94:70 },
  ];

  // VARIANT A: Editorial (cinematic hero, big typography)
  if (variant === 'A') return <ProfileEditorial athlete={athlete} isBasket={isBasket} liveMatch={liveMatch} relatedNews={relatedNews} radar={radar} otherAthletes={otherAthletes} setRoute={setRoute} setActiveSlug={setActiveSlug}/>;
  // VARIANT B: Bloomberg dossier
  if (variant === 'B') return <ProfileDossier athlete={athlete} isBasket={isBasket} liveMatch={liveMatch} relatedNews={relatedNews} radar={radar} otherAthletes={otherAthletes} setRoute={setRoute} setActiveSlug={setActiveSlug}/>;
  // VARIANT C: Trading card / baseball-card
  return <ProfileCard athlete={athlete} isBasket={isBasket} liveMatch={liveMatch} relatedNews={relatedNews} radar={radar} otherAthletes={otherAthletes} setRoute={setRoute} setActiveSlug={setActiveSlug}/>;
};

// ---------- Variant A: Editorial ----------
const ProfileEditorial = ({ athlete, isBasket, liveMatch, relatedNews, radar, otherAthletes, setRoute, setActiveSlug }) => {
  return (
    <div>
      {/* Hero */}
      <div className="hero-banner" style={{height: 380}}>
        <img src={athlete.action || athlete.photo}/>
        <div className="overlay"/>
        <div className="halftone"/>
        <div style={{position:'absolute', inset:0, padding:'24px 32px', display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
          <div className="flex items-center gap-3">
            <button className="btn ghost" onClick={()=>setRoute('roster')} style={{padding:'4px 10px'}}>← ROSTER</button>
            <span className="mono dim t10 u-wide">/ PLAYER / {athlete.last.toUpperCase()}</span>
            {liveMatch && <span className="live-pill" style={{marginLeft:'auto'}}>LIVE · {liveMatch.minute||liveMatch.period}</span>}
          </div>
          <div>
            <div className="mono t11 u-wide dim mb-1">#{String(athlete.number).padStart(2,'0')} · {athlete.posFull.toUpperCase()} · {athlete.team.toUpperCase()}</div>
            <h1 className="display" style={{fontSize:96, fontWeight:600, lineHeight:0.88, letterSpacing:'-.03em'}}>
              {athlete.first} <span className="serif" style={{fontStyle:'italic', fontWeight:400}}>{athlete.last}</span>
            </h1>
            <div className="mono t12 mt-3" style={{maxWidth:600}}>
              <span className="hot">▍</span> <span className="serif" style={{fontStyle:'italic', fontSize:18}}>{athlete.signature}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(6, 1fr)', borderBottom:'1px solid var(--line)'}}>
        {(isBasket ? [
          ['GAMES', athlete.season.games],
          ['PPG', athlete.season.ppg?.toFixed(1)],
          ['RPG', athlete.season.rpg?.toFixed(1)],
          ['APG', athlete.season.apg?.toFixed(1)],
          ['PER', athlete.season.per?.toFixed(1)],
          ['MV', fmtMVP(athlete.mv)],
        ] : [
          ['APPS', athlete.season.apps],
          ['GOALS', athlete.season.goals],
          ['ASSISTS', athlete.season.assists],
          ['xG+xA', (athlete.season.xg+athlete.season.xa).toFixed(1)],
          ['RATING', athlete.season.rating.toFixed(2)],
          ['MV', fmtMVP(athlete.mv)],
        ]).map(([k, v], i) => (
          <div key={k} style={{padding:'16px 20px', borderRight: i<5?'1px solid var(--line)':'none'}}>
            <div className="mono t10 dim u-wide mb-1">{k}</div>
            <div className="display tab" style={{fontSize:28, fontWeight:600}}>{v}</div>
          </div>
        ))}
      </div>

      {/* Body grid */}
      <div style={{padding:16, display:'grid', gridTemplateColumns:'1.3fr 1fr 1fr', gap:12}}>
        <PanelP id={1} title={isBasket?"GAME LOG / LAST 10":"MARKET VALUE / YTD"}>
          {isBasket
            ? <NBAGameChart log={athlete.gameLog}/>
            : <MVChart data={athlete.mvHist} color="var(--cyan)"/>}
          <div className="hr" style={{margin:'10px 0'}}/>
          <div className="mono t11 flex justify-between">
            <span className="dim">PEAK</span>
            <span className="tab">
              {isBasket
                ? `${Math.max(...athlete.gameLog.map(g=>g.pts))} pts vs ${athlete.gameLog.find(g=>g.pts===Math.max(...athlete.gameLog.map(x=>x.pts)))?.opp}`
                : `€${Math.max(...athlete.mvHist)}M · ${athlete.mvDelta>0?'+':''}${athlete.mvDelta}M in 90d`}
            </span>
          </div>
        </PanelP>

        <PanelP id={2} title="ATTRIBUTES / RADAR">
          <div style={{display:'flex', justifyContent:'center', padding:'8px 0'}}>
            <RadarChart stats={radar}/>
          </div>
          <div className="hr" style={{margin:'8px 0'}}/>
          <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:4}}>
            {radar.map(s => (
              <div key={s.label} className="mono t10 flex justify-between">
                <span className="dim">{s.label}</span>
                <span style={{fontWeight:600}}>{s.value}</span>
              </div>
            ))}
          </div>
        </PanelP>

        <PanelP id={3} title={isBasket?"SHOT ZONES":"HEAT MAP / LAST 5"}>
          {isBasket ? (
            <div>
              <Heatmap rows={5} cols={7} intensityFn={(r,c) => {
                const cx=3, cy=4; const d = Math.hypot(r-cx, c-cy);
                if (r===0 && (c===2||c===4)) return 0.9; // corner 3s
                if (d<2) return 0.7;
                return Math.max(0, 0.4 - d*0.08);
              }} accent="var(--red)"/>
              <div className="mono t10 dim u-wide mt-2">FG% by zone · 2024-25</div>
            </div>
          ) : (
            <div>
              <Heatmap rows={5} cols={8} intensityFn={(r,c) => {
                const cx = athlete.pos==='CB'?1:athlete.pos==='GK'?0:athlete.pos==='ST'?6:athlete.pos==='LW'?7:4;
                const cy = athlete.pos==='LW'?4:2;
                const d = Math.hypot(r-cy, c-cx);
                return Math.max(0, 0.9 - d*0.15);
              }} accent="var(--red)"/>
              <div className="mono t10 dim u-wide mt-2">AVG POSITION · LAST 5</div>
            </div>
          )}
        </PanelP>

        <PanelP id={4} title="RECENT FORM / RATINGS">
          <RatingBars ratings={athlete.ratings}/>
          <div className="flex mt-2 items-center gap-3">
            <FormPillsP form={athlete.form} size="lg"/>
            <span className="mono t11 dim u-wide" style={{marginLeft:'auto'}}>LAST 5 RESULTS</span>
          </div>
        </PanelP>

        <PanelP id={5} title="LAST MATCH">
          <div className="mono t10 dim u-wide mb-1">{athlete.lastMatch.comp} · {athlete.lastMatch.date}</div>
          <div className="display" style={{fontSize:24, fontWeight:600}}>{athlete.lastMatch.result}</div>
          <div className="dim mono t11 mb-3">vs {athlete.lastMatch.opp}</div>
          <div className="hr mb-3"/>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px 0'}}>
            {isBasket ? (
              <>
                <div className="mono t11"><span className="dim">PTS</span> <span style={{fontWeight:700}}>{athlete.lastMatch.pts}</span></div>
                <div className="mono t11"><span className="dim">REB</span> <span style={{fontWeight:700}}>{athlete.lastMatch.reb}</span></div>
                <div className="mono t11"><span className="dim">AST</span> <span style={{fontWeight:700}}>{athlete.lastMatch.ast}</span></div>
                <div className="mono t11"><span className="dim">MIN</span> <span style={{fontWeight:700}}>{athlete.lastMatch.min}</span></div>
              </>
            ) : (
              <>
                <div className="mono t11"><span className="dim">GOALS</span> <span style={{fontWeight:700}}>{athlete.lastMatch.goals}</span></div>
                <div className="mono t11"><span className="dim">ASSISTS</span> <span style={{fontWeight:700}}>{athlete.lastMatch.assists}</span></div>
                <div className="mono t11"><span className="dim">RATING</span> <span style={{fontWeight:700, color:'var(--green)'}}>{athlete.lastMatch.rating}</span></div>
                <div className="mono t11"><span className="dim">MINS</span> <span style={{fontWeight:700}}>{athlete.lastMatch.mins}'</span></div>
              </>
            )}
          </div>
        </PanelP>

        <PanelP id={6} title="BIOGRAPHY">
          <div className="mono t11" style={{display:'grid', gridTemplateColumns:'80px 1fr', gap:'6px 14px'}}>
            <span className="dim u t10">AGE</span><span>{athlete.age}</span>
            <span className="dim u t10">HEIGHT</span><span>{athlete.height} cm</span>
            <span className="dim u t10">FOOT</span><span>{athlete.foot}</span>
            <span className="dim u t10">NUMBER</span><span>#{athlete.number}</span>
            <span className="dim u t10">POS</span><span>{athlete.posFull}</span>
            <span className="dim u t10">CLUB</span><span>{athlete.team}</span>
            <span className="dim u t10">LEAGUE</span><span>{athlete.league} ({athlete.leagueCode})</span>
            <span className="dim u t10">STATUS</span><span className={athlete.status==='fit'?'pos':athlete.status==='questionable'?'live':'hot'}>{statusLabelP(athlete.status)}</span>
          </div>
          <div className="hr" style={{margin:'12px 0'}}/>
          <div className="serif" style={{fontSize:16, fontStyle:'italic', lineHeight:1.5, color:'var(--fg-2)'}}>
            "{athlete.storyline}"
          </div>
        </PanelP>

        <PanelP id={7} title="NEWS / WIRE">
          <div style={{margin:-12, maxHeight:260, overflowY:'auto'}}>
            {(relatedNews.length?relatedNews:HP.slice(0,5)).map((h, i) => (
              <div key={i} style={{padding:'8px 12px', borderBottom:'1px solid var(--line)'}}>
                <div className="flex gap-2 mb-1">
                  <span className="mono t10 dim tab">{h.time}</span>
                  <span className="mono t10 hot" style={{fontWeight:700}}>{h.tag}</span>
                  <span className="mono t10 dim" style={{marginLeft:'auto'}}>{h.src}</span>
                </div>
                <div className="mono t11">{h.text}</div>
              </div>
            ))}
          </div>
        </PanelP>
      </div>

      {/* Related athletes */}
      <div style={{padding:'0 16px 24px'}}>
        <PanelP id={8} title="OTHER STARS TRACKED" flush>
          <div style={{display:'grid', gridTemplateColumns:`repeat(${otherAthletes.length}, 1fr)`, gap:1, background:'var(--line)'}}>
            {otherAthletes.map(a => (
              <div key={a.id} onClick={()=>{setActiveSlug(a.slug); window.scrollTo(0,0);}} style={{
                background:'var(--bg)', padding:14, cursor:'pointer', textAlign:'center'
              }} onMouseEnter={e=>e.currentTarget.style.background='var(--bg-1)'}
                 onMouseLeave={e=>e.currentTarget.style.background='var(--bg)'}>
                <AvatarP athlete={a} size="lg"/>
                <div className="mono t11 mt-2" style={{fontWeight:600, textTransform:'uppercase'}}>{a.last}</div>
                <div className="dim mono t10 u-tight">{a.teamShort}</div>
              </div>
            ))}
          </div>
        </PanelP>
      </div>
    </div>
  );
};

// ---------- Variant B: Bloomberg dossier ----------
const ProfileDossier = ({ athlete, isBasket, liveMatch, relatedNews, radar, otherAthletes, setRoute, setActiveSlug }) => {
  return (
    <div style={{padding:16}}>
      {/* Top bar — like a security header */}
      <div style={{display:'grid', gridTemplateColumns:'auto 1fr auto', gap:16, alignItems:'center', marginBottom:12, padding:'12px 16px', background:'var(--bg-1)', border:'1px solid var(--line)'}}>
        <AvatarP athlete={athlete} size="xl"/>
        <div>
          <div className="flex gap-3 items-baseline">
            <div className="mono t10 u-wide hot" style={{fontWeight:700}}>{athlete.last.substring(0,4).toUpperCase()}:{athlete.leagueCode}</div>
            <div className="mono t10 dim">#{String(athlete.number).padStart(2,'0')} · {athlete.posFull} · {athlete.team}</div>
            {liveMatch && <span className="live-pill">LIVE · {liveMatch.minute||liveMatch.period}</span>}
          </div>
          <div className="display" style={{fontSize:44, fontWeight:600, lineHeight:1, letterSpacing:'-.02em', marginTop:4}}>
            {athlete.name}
          </div>
          <div className="mono t11 dim mt-1">
            {athlete.age}yo · {athlete.height}cm · {athlete.foot}-footed · Last update 14:22 UTC
          </div>
        </div>
        <div className="text-right">
          <div className="mono t10 dim u-wide">MKT VALUE</div>
          <div className="mono tab" style={{fontSize:36, fontWeight:700, lineHeight:1}}>{fmtMVP(athlete.mv)}</div>
          <div className={`mono tab t12 ${athlete.mvDelta>0?'pos':athlete.mvDelta<0?'neg':'dim'}`} style={{fontWeight:700}}>
            {athlete.mvDelta>0?'▲':athlete.mvDelta<0?'▼':'·'} {athlete.mvDelta>=0?'+':''}{athlete.mvDelta} ({athlete.mvDelta>0?'+':''}{(athlete.mvDelta/(athlete.mv-athlete.mvDelta)*100).toFixed(1)}%)
          </div>
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:12}}>
        {/* Left column — charts stacked */}
        <div style={{display:'flex', flexDirection:'column', gap:12}}>
          <PanelP id={1} title={isBasket?"GAME LOG / LAST 10":"VALUATION / 12M"}>
            {isBasket ? <NBAGameChart log={athlete.gameLog} height={180}/> : <MVChart data={athlete.mvHist} height={220}/>}
          </PanelP>
          <PanelP id={2} title="PERFORMANCE RATINGS / BY MATCH">
            <RatingBars ratings={athlete.ratings} height={130}/>
          </PanelP>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
            <PanelP id={3} title="ATTRIBUTES">
              <div style={{display:'flex', justifyContent:'center'}}><RadarChart stats={radar} size={200}/></div>
            </PanelP>
            <PanelP id={4} title="POSITIONAL HEAT">
              <Heatmap rows={6} cols={10} intensityFn={(r,c) => {
                const cx = athlete.pos==='CB'?1.5:athlete.pos==='GK'?0.5:athlete.pos==='ST'?8:athlete.pos==='LW'?8.5:5;
                const cy = athlete.pos==='LW'?4.5:2.5;
                return Math.max(0, 1 - Math.hypot(r-cy, c-cx)*0.18);
              }} accent="var(--red)"/>
            </PanelP>
          </div>
        </div>

        {/* Right column — quick facts */}
        <div style={{display:'flex', flexDirection:'column', gap:12}}>
          <PanelP id={5} title="SEASON STATS">
            <div style={{display:'grid', gridTemplateColumns:'1fr auto', gap:'6px 0'}}>
              {(isBasket ? [
                ['Games', athlete.season.games],
                ['PPG', athlete.season.ppg?.toFixed(1)],
                ['RPG', athlete.season.rpg?.toFixed(1)],
                ['APG', athlete.season.apg?.toFixed(1)],
                ['PER', athlete.season.per?.toFixed(1)],
                ['FG%', athlete.season.fg+'%'],
                ['Minutes', athlete.season.minutes],
              ] : [
                ['Appearances', athlete.season.apps],
                ['Goals', athlete.season.goals],
                ['Assists', athlete.season.assists],
                ['Minutes', athlete.season.minutes],
                ['xG', athlete.season.xg?.toFixed(1)],
                ['xA', athlete.season.xa?.toFixed(1)],
                ['Key passes', athlete.season.keyPasses],
                ['Shots', athlete.season.shots],
                ['Rating', athlete.season.rating?.toFixed(2)],
              ]).map(([k,v]) => (
                <React.Fragment key={k}>
                  <span className="mono t11 dim">{k}</span>
                  <span className="mono tab t11" style={{fontWeight:700}}>{v}</span>
                </React.Fragment>
              ))}
            </div>
          </PanelP>

          <PanelP id={6} title="LAST MATCH">
            <div className="mono t10 dim u-wide mb-1">{athlete.lastMatch.comp} · {athlete.lastMatch.date}</div>
            <div className="display" style={{fontSize:22, fontWeight:600}}>{athlete.lastMatch.result}</div>
            <div className="dim mono t11 mb-2">vs {athlete.lastMatch.opp}</div>
            <div className="hr mb-2"/>
            <div className="mono t11">
              {isBasket
                ? <>{athlete.lastMatch.pts} PTS · {athlete.lastMatch.reb} REB · {athlete.lastMatch.ast} AST · {athlete.lastMatch.min} MIN</>
                : <>{athlete.lastMatch.goals}G · {athlete.lastMatch.assists}A · <span style={{color:'var(--green)'}}>{athlete.lastMatch.rating}</span> RTG · {athlete.lastMatch.mins}'</>}
            </div>
          </PanelP>

          {athlete.next && (
            <PanelP id={7} title="NEXT FIXTURE">
              <div className="mono t10 dim u-wide mb-1">{athlete.next.comp} · {athlete.next.date}</div>
              <div className="display" style={{fontSize:18, fontWeight:600}}>
                {athlete.next.home?'vs':'@'} {athlete.next.opp}
              </div>
              <div className="dim mono t11">KO {athlete.next.kickoff}</div>
            </PanelP>
          )}

          <PanelP id={8} title="WIRE">
            <div style={{margin:-12}}>
              {(relatedNews.length?relatedNews:HP.slice(0,4)).map((h,i) => (
                <div key={i} style={{padding:'8px 12px', borderBottom:'1px solid var(--line)'}}>
                  <div className="flex gap-2 mb-1">
                    <span className="mono t10 dim tab">{h.time}</span>
                    <span className="mono t10 hot" style={{fontWeight:700}}>{h.tag}</span>
                  </div>
                  <div className="mono t11">{h.text}</div>
                </div>
              ))}
            </div>
          </PanelP>
        </div>
      </div>
    </div>
  );
};

// ---------- Variant C: Trading Card ----------
const ProfileCard = ({ athlete, isBasket, radar, relatedNews, otherAthletes, setRoute, setActiveSlug }) => {
  return (
    <div style={{padding:32, minHeight:'calc(100vh - 56px)', background:
      `repeating-linear-gradient(45deg, var(--bg) 0 20px, var(--bg-1) 20px 21px)`,
    }}>
      <button className="btn ghost mb-3" onClick={()=>setRoute('roster')}>← ROSTER</button>

      <div style={{display:'grid', gridTemplateColumns:'480px 1fr', gap:24}}>
        {/* The card */}
        <div style={{
          aspectRatio:'3/4.3', background:'var(--bg)',
          border:'2px solid var(--red)', position:'relative', overflow:'hidden',
          boxShadow:'0 20px 60px rgba(227,10,23,.15), inset 0 0 0 4px var(--bg), inset 0 0 0 5px var(--red)',
        }}>
          {/* Top strip */}
          <div style={{padding:'10px 14px', background:'var(--red)', color:'#fff', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <span className="mono t11 u-wide" style={{fontWeight:700}}>TST // SERIES 2026</span>
            <span className="mono t11" style={{fontWeight:700}}>#{String(athlete.number).padStart(2,'0')}</span>
          </div>
          {/* Photo */}
          <div style={{position:'relative', height:'52%', overflow:'hidden', background:'var(--bg-2)'}}>
            <img src={athlete.action || athlete.photo} style={{width:'100%', height:'100%', objectFit:'cover', objectPosition:'center 20%'}}/>
            <div style={{position:'absolute', inset:0, background:'linear-gradient(180deg, transparent 60%, var(--bg))'}}/>
            <div style={{position:'absolute', left:14, bottom:10}}>
              <div className="mono t10 u-wide dim">{athlete.leagueCode} · {athlete.teamShort}</div>
            </div>
            <div style={{position:'absolute', right:14, top:14, background:'var(--bg)', border:'1px solid var(--red)', padding:'4px 8px'}}>
              <div className="mono t10 u-wide dim">{athlete.pos}</div>
            </div>
          </div>
          {/* Name bar */}
          <div style={{padding:'8px 14px', borderBottom:'1px solid var(--line)'}}>
            <div className="display" style={{fontSize:32, fontWeight:600, lineHeight:1, letterSpacing:'-.02em'}}>{athlete.first}</div>
            <div className="display" style={{fontSize:32, fontWeight:700, lineHeight:1, letterSpacing:'-.02em', color:'var(--red)', fontStyle:'italic'}}>{athlete.last.toUpperCase()}</div>
          </div>
          {/* Stats grid (card-back style, but on front) */}
          <div style={{padding:'10px 14px'}}>
            <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:8}}>
              {(isBasket ? [
                ['PPG', athlete.season.ppg?.toFixed(1)],
                ['RPG', athlete.season.rpg?.toFixed(1)],
                ['APG', athlete.season.apg?.toFixed(1)],
                ['PER', athlete.season.per?.toFixed(1)],
                ['FG%', athlete.season.fg],
                ['MV', fmtMVP(athlete.mv)],
              ] : [
                ['APP', athlete.season.apps],
                ['GOALS', athlete.season.goals],
                ['AST', athlete.season.assists],
                ['xG', athlete.season.xg?.toFixed(1)],
                ['RTG', athlete.season.rating?.toFixed(2)],
                ['MV', fmtMVP(athlete.mv)],
              ]).map(([k,v]) => (
                <div key={k} style={{padding:'6px 0', borderTop:'1px solid var(--line)'}}>
                  <div className="mono t10 dim u-wide">{k}</div>
                  <div className="mono tab" style={{fontSize:18, fontWeight:700}}>{v}</div>
                </div>
              ))}
            </div>
            <div className="hr" style={{margin:'10px 0'}}/>
            <div className="serif" style={{fontSize:13, fontStyle:'italic', color:'var(--fg-2)', lineHeight:1.4}}>
              "{athlete.signature}"
            </div>
            <div style={{marginTop:8, paddingTop:8, borderTop:'1px dashed var(--line)', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <span className="mono t10 dim">{athlete.age}YO · {athlete.height}CM · {athlete.foot.toUpperCase()}</span>
              <TstGlyphP size={18}/>
            </div>
          </div>
        </div>

        {/* Side dossier */}
        <div style={{display:'flex', flexDirection:'column', gap:12}}>
          <PanelP id={1} title="RATINGS">
            <RatingBars ratings={athlete.ratings} height={120}/>
          </PanelP>
          <PanelP id={2} title="RADAR / ATTRIBUTES">
            <div style={{display:'flex', justifyContent:'center'}}><RadarChart stats={radar} size={220}/></div>
          </PanelP>
          <PanelP id={3} title="COLLECT THE SET">
            <div style={{display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:8}}>
              {otherAthletes.map(a => (
                <div key={a.id} onClick={()=>{setActiveSlug(a.slug); window.scrollTo(0,0);}} style={{
                  cursor:'pointer', aspectRatio:'3/4', border:'1px solid var(--line-2)',
                  padding:6, textAlign:'center',
                }}>
                  <AvatarP athlete={a} size="lg"/>
                  <div className="mono t10 mt-1" style={{fontWeight:700, textTransform:'uppercase'}}>{a.last.substring(0,8)}</div>
                  <div className="mono t10 dim">#{String(a.number).padStart(2,'0')}</div>
                </div>
              ))}
            </div>
          </PanelP>
        </div>
      </div>
    </div>
  );
};

window.PAGES = window.PAGES || {};
window.PAGES.Profile = Profile;
})();
