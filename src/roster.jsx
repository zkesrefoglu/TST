// ==================== ROSTER DASHBOARD ====================
(function() {
const { useState, useEffect } = React;
const { Panel: PanelR, Avatar: AvatarR, FormPills: FormPillsR, Spark: SparkR } = window.ATOMS;
const { ATHLETES: AR } = window.DATA;
const { fmtMV: fmtMVR, statusLabel: statusLabelR, statusColor: statusColorR } = window.HELPERS;

const Roster = ({ setRoute, setActiveSlug, filterSport, setFilterSport }) => {
  const [sort, setSort] = useState({ key: 'mv', dir: 'desc' });
  const [q, setQ] = useState('');

  const gotoProfile = (slug) => { setActiveSlug(slug); setRoute('profile'); };

  let rows = [...AR];
  if (filterSport !== 'all') rows = rows.filter(a => a.sport === filterSport);
  if (q) rows = rows.filter(a =>
    a.name.toLowerCase().includes(q.toLowerCase()) ||
    a.team.toLowerCase().includes(q.toLowerCase()) ||
    a.league.toLowerCase().includes(q.toLowerCase())
  );
  rows.sort((a, b) => {
    const get = (x) => {
      if (sort.key === 'mv') return x.mv;
      if (sort.key === 'age') return x.age;
      if (sort.key === 'rating') return x.season.rating;
      if (sort.key === 'goals') return x.sport==='basketball' ? (x.season.ppg||0) : x.season.goals;
      if (sort.key === 'apps') return x.season.apps;
      if (sort.key === 'delta') return x.mvDelta;
      if (sort.key === 'name') return x.last;
      return 0;
    };
    const va = get(a), vb = get(b);
    if (typeof va === 'string') return sort.dir==='asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    return sort.dir==='asc' ? va-vb : vb-va;
  });

  const toggleSort = (key) => setSort(s => s.key===key ? {key, dir: s.dir==='asc'?'desc':'asc'} : {key, dir:'desc'});
  const arrow = (key) => sort.key!==key ? <span className="dim">·</span> : sort.dir==='asc' ? '▲' : '▼';

  const totalMV = rows.reduce((s,a)=>s+a.mv,0);
  const totalApps = rows.reduce((s,a)=>s+a.season.apps,0);
  const totalGoals = rows.filter(a=>a.sport==='football').reduce((s,a)=>s+a.season.goals,0);
  const avgRating = rows.filter(a=>a.season.rating).reduce((s,a)=>s+a.season.rating,0) / (rows.filter(a=>a.season.rating).length||1);

  return (
    <div style={{padding:16}}>
      {/* Toolbar */}
      <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:12, flexWrap:'wrap'}}>
        <div className="mono dim t10 u-wide">ROSTER //</div>
        <input className="input" placeholder="search name, team, league" value={q} onChange={e=>setQ(e.target.value)} style={{width:260}}/>
        <div className="flex gap-1">
          {['all','football','basketball'].map(s => (
            <button key={s} className={`btn ${filterSport===s?'primary':''}`} onClick={()=>setFilterSport(s)} style={{padding:'4px 10px', fontSize:10}}>
              {s}
            </button>
          ))}
        </div>
        <div style={{marginLeft:'auto'}} className="mono t11 dim">
          <span style={{color:'var(--fg-2)'}}>{rows.length}</span> rows · <span style={{color:'var(--fg-2)'}}>€{totalMV.toFixed(0)}M</span> total · <span style={{color:'var(--fg-2)'}}>{totalApps}</span> apps · <span style={{color:'var(--fg-2)'}}>{totalGoals}</span> G · avg <span style={{color:'var(--fg-2)'}}>{avgRating.toFixed(2)}</span>
        </div>
      </div>

      <PanelR id={1} title="ATHLETES / SORTABLE TABLE" flush>
        <table className="tbl">
          <thead>
            <tr>
              <th style={{width:40}}>#</th>
              <th style={{width:60}}></th>
              <th onClick={()=>toggleSort('name')} style={{cursor:'pointer'}}>ATHLETE {arrow('name')}</th>
              <th>TEAM · LGE</th>
              <th>POS</th>
              <th className="center" onClick={()=>toggleSort('age')} style={{cursor:'pointer'}}>AGE {arrow('age')}</th>
              <th className="center">STATUS</th>
              <th className="center">FORM</th>
              <th className="num" onClick={()=>toggleSort('apps')} style={{cursor:'pointer'}}>APP {arrow('apps')}</th>
              <th className="num" onClick={()=>toggleSort('goals')} style={{cursor:'pointer'}}>G/PPG {arrow('goals')}</th>
              <th className="num" onClick={()=>toggleSort('rating')} style={{cursor:'pointer'}}>RTG {arrow('rating')}</th>
              <th style={{width:70}}>TREND</th>
              <th className="num" onClick={()=>toggleSort('mv')} style={{cursor:'pointer'}}>MV {arrow('mv')}</th>
              <th className="num" onClick={()=>toggleSort('delta')} style={{cursor:'pointer'}}>Δ90D {arrow('delta')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a,i) => (
              <tr key={a.id} onClick={()=>gotoProfile(a.slug)} style={{cursor:'pointer'}}>
                <td className="dim">{String(i+1).padStart(2,'0')}</td>
                <td><AvatarR athlete={a} size="sm"/></td>
                <td>
                  <div style={{fontWeight:600, textTransform:'uppercase'}}>{a.last}, {a.first.substring(0,1)}.</div>
                  <div className="dim t10">{a.name}</div>
                </td>
                <td>
                  <div>{a.teamShort}</div>
                  <div className="dim t10">{a.leagueCode} · {a.league}</div>
                </td>
                <td>{a.pos}</td>
                <td className="center">{a.age}</td>
                <td className="center">
                  <span className={`chip ${statusColorR(a.status)==='green'?'green':statusColorR(a.status)==='amber'?'amber':'red'}`} style={{fontSize:9}}>
                    {statusLabelR(a.status)}
                  </span>
                </td>
                <td className="center"><FormPillsR form={a.form}/></td>
                <td className="num">{a.season.apps}</td>
                <td className="num" style={{fontWeight:600}}>
                  {a.sport==='basketball' ? a.season.ppg?.toFixed(1) : a.season.goals}
                  {a.sport==='football' && <span className="dim"> / {a.season.assists}</span>}
                </td>
                <td className="num">
                  <span style={{fontWeight:600, color: a.season.rating>=7.5?'var(--green)':a.season.rating>=7?'var(--fg)':'var(--amber)'}}>
                    {a.season.rating?.toFixed(2)}
                  </span>
                </td>
                <td style={{padding:'2px 10px'}}>
                  <div style={{width:60, height:24}}><SparkR data={a.mvHist} color={a.mvDelta>0?'var(--green)':a.mvDelta<0?'var(--rose)':'var(--fg-3)'} height={24}/></div>
                </td>
                <td className="num" style={{fontWeight:700}}>{fmtMVR(a.mv)}</td>
                <td className="num">
                  <span className={a.mvDelta>0?'pos':a.mvDelta<0?'neg':'dim'}>
                    {a.mvDelta>0?'▲':a.mvDelta<0?'▼':'·'} {a.mvDelta>=0?'+':''}{a.mvDelta.toFixed(1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </PanelR>

      {/* Summary footer */}
      <div style={{marginTop:12, display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:12}}>
        <PanelR id={2} title="BY LEAGUE">
          <div style={{display:'grid', gridTemplateColumns:'1fr auto', gap:'4px 10px'}}>
            {Object.entries(rows.reduce((acc,a)=>{acc[a.league]=(acc[a.league]||0)+1; return acc;},{})).sort((a,b)=>b[1]-a[1]).map(([lg, n]) => (
              <React.Fragment key={lg}>
                <span className="mono t11">{lg}</span>
                <span className="mono tab t11" style={{fontWeight:700}}>{n}</span>
              </React.Fragment>
            ))}
          </div>
        </PanelR>
        <PanelR id={3} title="BY POSITION">
          <div style={{display:'grid', gridTemplateColumns:'1fr auto', gap:'4px 10px'}}>
            {Object.entries(rows.reduce((acc,a)=>{acc[a.pos]=(acc[a.pos]||0)+1; return acc;},{})).sort((a,b)=>b[1]-a[1]).map(([p,n]) => (
              <React.Fragment key={p}>
                <span className="mono t11">{p} <span className="dim">· {rows.find(x=>x.pos===p)?.posFull}</span></span>
                <span className="mono tab t11" style={{fontWeight:700}}>{n}</span>
              </React.Fragment>
            ))}
          </div>
        </PanelR>
        <PanelR id={4} title="AGE DISTRIBUTION">
          <div style={{display:'flex', alignItems:'flex-end', gap:4, height:80}}>
            {['<21','21-24','25-28','29+'].map((bucket, i) => {
              const n = rows.filter(a => {
                if (bucket==='<21') return a.age<21;
                if (bucket==='21-24') return a.age>=21&&a.age<=24;
                if (bucket==='25-28') return a.age>=25&&a.age<=28;
                return a.age>=29;
              }).length;
              const h = (n/rows.length)*60 + 4;
              return (
                <div key={bucket} style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4}}>
                  <span className="mono t11" style={{fontWeight:700}}>{n}</span>
                  <div style={{width:'100%', height:h, background:'var(--red)', opacity:0.6+i*0.1}}/>
                  <span className="mono t10 dim">{bucket}</span>
                </div>
              );
            })}
          </div>
        </PanelR>
        <PanelR id={5} title="VALUE BREAKDOWN">
          <div style={{fontSize:32, fontWeight:700}} className="mono tab">€{totalMV.toFixed(0)}M</div>
          <div className="mono t10 dim u-wide mt-1">TOTAL TRANSFERMARKT</div>
          <div className="hr" style={{margin:'10px 0'}}/>
          <div className="mono t11 flex justify-between"><span className="dim">HIGH</span><span>{rows[0]?.last || '—'}</span></div>
          <div className="mono t11 flex justify-between"><span className="dim">LOW</span><span>{[...rows].sort((a,b)=>a.mv-b.mv)[0]?.last || '—'}</span></div>
          <div className="mono t11 flex justify-between"><span className="dim">MEDIAN</span><span className="tab">€{([...rows].sort((a,b)=>a.mv-b.mv)[Math.floor(rows.length/2)]?.mv || 0).toFixed(1)}M</span></div>
        </PanelR>
      </div>
    </div>
  );
};

window.PAGES = window.PAGES || {};
window.PAGES.Roster = Roster;
})();
