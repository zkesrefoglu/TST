// ==================== CHARTS ====================
(function() {
const { ATHLETES: A2 } = window.DATA;

// Market value line chart
const MVChart = ({ data, color='var(--cyan)', height=160 }) => {
  const w = 400, h = height;
  const pad = { l: 32, r: 8, t: 10, b: 22 };
  const min = Math.min(...data), max = Math.max(...data);
  const xStep = (w - pad.l - pad.r) / (data.length - 1);
  const yScale = (v) => pad.t + (h - pad.t - pad.b) * (1 - (v - min) / (max - min || 1));
  const pts = data.map((v, i) => [pad.l + i * xStep, yScale(v)]);
  const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const areaD = d + ` L${pts[pts.length-1][0]},${h-pad.b} L${pts[0][0]},${h-pad.b} Z`;
  const months = ['JUN','JUL','AUG','SEP','OCT','NOV','DEC','JAN','FEB','MAR','APR'];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{width:'100%', height: h}}>
      {/* grid */}
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
        const y = pad.t + (h - pad.t - pad.b) * t;
        return <line key={i} x1={pad.l} x2={w-pad.r} y1={y} y2={y} stroke="var(--line)" strokeDasharray="2 3"/>;
      })}
      {/* y axis labels */}
      {[0, 0.5, 1].map((t, i) => {
        const y = pad.t + (h - pad.t - pad.b) * t;
        const v = max - (max - min) * t;
        return <text key={i} x={4} y={y+3} fill="var(--fg-3)" fontSize="9" fontFamily="var(--mono)">€{v.toFixed(0)}M</text>;
      })}
      {/* x axis labels */}
      {months.slice(0, data.length).filter((_,i)=>i%2===0).map((m, i) => (
        <text key={m} x={pad.l + i*2*xStep} y={h-6} fill="var(--fg-3)" fontSize="9" fontFamily="var(--mono)" textAnchor="middle">{m}</text>
      ))}
      <path d={areaD} fill={color} fillOpacity="0.1"/>
      <path d={d} fill="none" stroke={color} strokeWidth="1.5"/>
      {pts.map((p,i) => <circle key={i} cx={p[0]} cy={p[1]} r="2" fill="var(--bg)" stroke={color} strokeWidth="1"/>)}
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="3.5" fill={color}/>
    </svg>
  );
};

// Rating trend bar chart
const RatingBars = ({ ratings, height=110 }) => {
  const w = 300, h = height;
  const pad = { l: 20, r: 8, t: 6, b: 18 };
  const min = 5, max = 10;
  const bw = (w - pad.l - pad.r) / ratings.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{width:'100%', height:h}}>
      {[6, 7, 8, 9].map(v => {
        const y = pad.t + (h - pad.t - pad.b) * (1 - (v-min)/(max-min));
        return (
          <g key={v}>
            <line x1={pad.l} x2={w-pad.r} y1={y} y2={y} stroke="var(--line)" strokeDasharray="2 2"/>
            <text x={3} y={y+3} fill="var(--fg-3)" fontSize="8" fontFamily="var(--mono)">{v}.0</text>
          </g>
        );
      })}
      {ratings.map((r, i) => {
        const barH = (h - pad.t - pad.b) * ((r-min)/(max-min));
        const y = h - pad.b - barH;
        const x = pad.l + i*bw + 1;
        const color = r >= 8 ? 'var(--green)' : r >= 7 ? 'var(--cyan)' : r >= 6 ? 'var(--amber)' : 'var(--rose)';
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw-2} height={barH} fill={color} fillOpacity=".8"/>
            <text x={x + bw/2} y={h-6} fill="var(--fg-3)" fontSize="7" fontFamily="var(--mono)" textAnchor="middle">
              {String(i+1).padStart(2,'0')}
            </text>
          </g>
        );
      })}
      {/* avg line */}
      {(() => {
        const avg = ratings.reduce((a,b)=>a+b,0)/ratings.length;
        const y = pad.t + (h - pad.t - pad.b) * (1 - (avg-min)/(max-min));
        return (
          <g>
            <line x1={pad.l} x2={w-pad.r} y1={y} y2={y} stroke="var(--red)" strokeDasharray="3 2"/>
            <text x={w-pad.r-2} y={y-2} fill="var(--red)" fontSize="8" fontFamily="var(--mono)" textAnchor="end">AVG {avg.toFixed(2)}</text>
          </g>
        );
      })()}
    </svg>
  );
};

// NBA game log chart (pts/reb/ast per game)
const NBAGameChart = ({ log, height=150 }) => {
  const w = 400, h = height;
  const pad = { l: 24, r: 8, t: 10, b: 26 };
  const maxPts = Math.max(...log.map(g=>g.pts)) + 5;
  const bw = (w - pad.l - pad.r) / log.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{width:'100%', height:h}}>
      {[10,20,30].map(v => {
        const y = pad.t + (h - pad.t - pad.b) * (1 - v/maxPts);
        return (
          <g key={v}>
            <line x1={pad.l} x2={w-pad.r} y1={y} y2={y} stroke="var(--line)" strokeDasharray="2 2"/>
            <text x={4} y={y+3} fill="var(--fg-3)" fontSize="8" fontFamily="var(--mono)">{v}</text>
          </g>
        );
      })}
      {log.map((g, i) => {
        const x = pad.l + i*bw + 2;
        const ptsH = (h - pad.t - pad.b) * (g.pts/maxPts);
        const y = h - pad.b - ptsH;
        const color = g.res === 'W' ? 'var(--green)' : 'var(--rose)';
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw-4} height={ptsH} fill={color} fillOpacity=".3"/>
            <rect x={x} y={y} width={bw-4} height="2" fill={color}/>
            <text x={x+(bw-4)/2} y={y-4} fill="#e8e8e8" fontSize="9" fontFamily="var(--mono)" textAnchor="middle" fontWeight="700">{g.pts}</text>
            <text x={x+(bw-4)/2} y={h-15} fill="var(--fg-2)" fontSize="7" fontFamily="var(--mono)" textAnchor="middle">{g.opp}</text>
            <text x={x+(bw-4)/2} y={h-5} fill={color} fontSize="8" fontFamily="var(--mono)" textAnchor="middle" fontWeight="700">{g.res}</text>
          </g>
        );
      })}
    </svg>
  );
};

// Hex radar stats
const RadarChart = ({ stats, size=180 }) => {
  // stats: array of {label, value 0-100}
  const cx = size/2, cy = size/2, r = size/2 - 22;
  const n = stats.length;
  const pt = (i, rad) => {
    const a = (Math.PI*2 * i / n) - Math.PI/2;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  };
  const poly = stats.map((s,i) => pt(i, r * (s.value/100)).join(',')).join(' ');
  return (
    <svg width={size} height={size}>
      {[0.25, 0.5, 0.75, 1].map(t => (
        <polygon key={t} points={Array.from({length:n}).map((_,i)=>pt(i, r*t).join(',')).join(' ')}
          fill="none" stroke="var(--line)" strokeDasharray="2 3"/>
      ))}
      {Array.from({length:n}).map((_,i) => {
        const [x,y] = pt(i, r);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)"/>;
      })}
      <polygon points={poly} fill="var(--red)" fillOpacity=".2" stroke="var(--red)" strokeWidth="1.5"/>
      {stats.map((s,i) => {
        const [x,y] = pt(i, r+12);
        return (
          <g key={s.label}>
            <text x={x} y={y} fill="var(--fg-2)" fontSize="9" fontFamily="var(--mono)" textAnchor="middle" dominantBaseline="middle">{s.label}</text>
          </g>
        );
      })}
      {stats.map((s,i) => {
        const [x,y] = pt(i, r*(s.value/100));
        return <circle key={i} cx={x} cy={y} r="2.5" fill="var(--red)"/>;
      })}
    </svg>
  );
};

// Heatmap (pitch position or shot chart)
const Heatmap = ({ rows=6, cols=10, intensityFn, accent='var(--red)' }) => {
  const cells = [];
  for (let r=0; r<rows; r++) {
    for (let c=0; c<cols; c++) {
      const v = intensityFn(r, c);
      cells.push({ r, c, v });
    }
  }
  return (
    <div style={{display:'grid', gridTemplateColumns:`repeat(${cols}, 1fr)`, gap:1, background:'var(--line)', padding:1}}>
      {cells.map((cell, i) => (
        <div key={i} style={{
          aspectRatio: 1,
          background: `color-mix(in srgb, ${accent} ${cell.v*100}%, var(--bg-2))`,
          position:'relative',
        }}/>
      ))}
    </div>
  );
};

window.CHARTS = { MVChart, RatingBars, NBAGameChart, RadarChart, Heatmap };
})();
