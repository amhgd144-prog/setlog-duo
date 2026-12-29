import { Icon } from '../icons.js';
import { html, useState, useMemo } from '../lib.js';
import { S, useStore, workoutsFor, profileLabel, getProfile, withProfileCalc } from '../store.js';
import { Screen, Seg, push, nav } from '../ui.js';
import { fmt, fmtClock, kgTo, fmtNum } from '../util.js';
import { setText, wUnit } from '../format.js';
import { niceTicks } from '../charts.js';
import { usesWeight, usesTime, hasLoadRecords } from '../calc.js';
import { performedExercises, timePoints } from '../core/exercise-time.js';
import { TimeDetails, TimeStats } from './timing-ui.js';
import { chartDates, pointsFor } from '../core/progress.js';

const ranges = ['1M','3M','6M','1Y','All'].map((label,i)=>({label,value:[1,3,6,12,0][i]}));
const labels = {elapsed:'Exercise time',weight:'Heaviest weight',avg:'Average weight',sets:'Individual sets',rm:'Estimated 1RM',volume:'Session volume',time:'Longest duration',reps:'Most reps'};
const date = t => new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const stamp = t => fmt.short(t) + ' · ' + new Date(t).toLocaleTimeString();
import {Muscles} from './muscles.js';
export function ProgressTab(){
 const [view,switchTo]=useState('Exercises');
 useStore('nav','settings');
 if(nav.tab!=='progress')return null;
 return html`<${Screen} large="Progress" variant=${S.settings.newUI ? 'journal-progress' : ''}>
 <div style=${{marginBottom:S.settings.newUI?6:12}}><${Seg} options=${['Exercises','Muscles'].map(value=>({value,label:value}))} value=${view} onChange=${switchTo}/></div>
 <div hidden=${view!=='Exercises'}><${ExerciseGraph}/></div>
 ${view==='Muscles'&&html`<${Muscles}/>`}<//>`;
}
function ExerciseGraph() {
  useStore('workouts','exercises','settings','profiles','profile','nav');
  const [id,choose] = useState('');
  const [query,search] = useState('');
  const [editing,open] = useState(false);
  const [selectedMode,select] = useState('both');
  const classic = !S.settings.newUI;
  const mode = S.settings.duoEnabled ? selectedMode : 'p1';
  const histories = useMemo(() => {
    const ids = mode === 'both' ? ['p1','p2'] : [mode];
    return ids.map(pid => ({ pid, records: workoutsFor(pid).filter(w => !w.sample) }));
  }, [mode, S.v.workouts]);
  const history = useMemo(() => histories.flatMap(h => h.records), [histories]);
  const all = useMemo(() => performedExercises(history, S.exercises), [history, S.v.exercises]);
  const [measure,setMetric] = useState('weight');
  const [months,setMonths] = useState(0);
  const [warmups,toggle] = useState(false);
  const [selection,pick] = useState('');
  if (nav.tab !== 'progress') return null;
  const profiles = S.settings.duoEnabled && html`<${Seg}
    options=${['p1','p2','both'].map(value=>({value,label:value==='both'?'Both':profileLabel(value)}))}
    value=${mode} onChange=${pid=>{select(pid);pick('');search('');open(false);}} />`;
  const ex = all.find(e => e.id === id) || all[0];
  if (!ex) return html`<div class="progress-view">${profiles}
    <p class="footnote">Check off a set and finish a workout to see exercises here.</p></div>`;
  const matches = editing ? all.filter(e=>e.name.toLowerCase().includes(query.trim().toLowerCase())) : [];
  const cats = new Set([ex.category]);
  for (const w of history) for (const e of w.exercises) if (e.exerciseId===ex.id && e.category) cats.add(e.category);
  const metrics = [...([...cats].some(usesWeight)?['weight','avg','sets']:[]),...([...cats].some(usesTime)?['time']:[]), ...([...cats].some(hasLoadRecords)?['rm','volume']:[])];
  if (!metrics.length) metrics.push('reps');
  metrics.push('elapsed');
  const metric = metrics.includes(measure)?measure:metrics[0];
  const elapsed = metric === 'elapsed';
  const time = elapsed || metric==='time', unit = time?'':metric==='reps'?'reps':wUnit();
  const format = v => time ? fmtClock(Math.round(v)) : fmtNum(v,2);
  const value = v => unit ? format(v)+' '+unit : format(v);
  const cutoff = new Date();
  cutoff.setHours(0,0,0,0);
  const day = cutoff.getDate();
  cutoff.setDate(1); cutoff.setMonth(cutoff.getMonth()-months);
  cutoff.setDate(Math.min(day,new Date(cutoff.getFullYear(),cutoff.getMonth()+1,0).getDate()));
  const options = {warmups, since:months?+cutoff:0, formula:S.settings.formula};
  const series = histories.map(({pid,records})=>{
    const points = elapsed ? timePoints(records,ex,options)
      : withProfileCalc(pid,()=>pointsFor(records,ex,metric,options));
    const color=getProfile(pid).color;
    return {pid,color,points:points.map((p,i)=>({...p,pid,color,key:pid+':'+p.id+':'+i,y:unit===wUnit()?kgTo(p.y,unit):p.y}))};
  });
  const pts=series.flatMap(s=>s.points).sort((a,b)=>a.x-b.x);
  const selected=pts.find(p=>p.key===selection)||pts.at(-1);
  const first=pts[0]?.x,last=pts.at(-1)?.x;
  const ticks=pts.length?niceTicks(Math.min(...pts.map(p=>p.y)),Math.max(...pts.map(p=>p.y)),classic?4:5,{time}).filter(t=>t>=0):[];
  if(ticks.length===1) ticks.push(ticks[0]+1);
  const left = classic ? 58 : ticks.some(t => format(t).length > 5) ? 62 : 38;
  const x=p=>last===first?(classic?190:180):left+(p.x-first)/(last-first)*(326-left);
  const dates = !selected ? [] : classic && first !== last ? [first,last] : chartDates(first, last);
  const axisDate = t => dates.length > 2 ? new Date(t).toLocaleDateString(undefined, {month:'short'})
    : new Date(first).getFullYear() !== new Date(last).getFullYear() ? fmt.short(t) : date(t);
  const range = html`<${Seg} id="progress-range" options=${ranges} value=${months} onChange=${setMonths} />`;
  const y=p=>158-(p.y-ticks[0])/(ticks.at(-1)-ticks[0])*140;
  const step=dir=>pick(pts[pts.indexOf(selected)+dir]?.key);
  const openSession = () => push('workout-detail', {id:selected.id});
  const itemText = elapsed ? selected && html`<${TimeDetails} point=${selected} />`
    : selected?.items.map(i => '#' + i.n + ' ' + setText(i.s,i.cat)).join(' · ');
  const prev = selected && html`<button aria-label="Previous point" disabled=${selected===pts[0]} onClick=${()=>step(-1)}>‹</button>`;
  const next = selected && html`<button aria-label="Next point" disabled=${selected===pts.at(-1)} onClick=${()=>step(1)}>›</button>`;
  return html`<div class="progress-view">
      <button class="pick-ex" aria-expanded=${editing} onClick=${()=>{search('');open(!editing);}}>${ex.name} <${Icon} name="chevronDown" size=${18} /></button>
      ${editing && html`<div class="progress-options">
        <input class="input" autoFocus placeholder="Search exercises" value=${query} onInput=${e=>search(e.target.value)} />
        <div>${matches.length ? matches.map(e=>html`<button class="performed" key=${e.id}
          onClick=${()=>{choose(e.id);open(false);pick('');if(!elapsed)setMetric('weight');}}>
          <span>${e.name}</span><small>${e.sessions} ${e.sessions===1?'session':'sessions'}</small></button>`)
          : html`<p class="footnote">No logged exercises match.</p>`}</div></div>`}
      ${profiles}
      <div class="progress-controls">
        <select aria-label="Metric" value=${metric} onChange=${e=>{setMetric(e.target.value);pick('');}}>${metrics.map(m=>html`<option value=${m} selected=${metric===m}>${labels[m]}</option>`)}</select>
        <label><input type="checkbox" checked=${warmups} onChange=${e=>toggle(e.target.checked)} /> Warm-ups</label>
      </div>
      ${elapsed && html`<p class="time-note">First to last completed ${warmups ? '' : 'working '}set, including rest between sets.</p>`}
      ${selected ? html`<section class="plot">
        ${classic ? html`<div class="legend">${series.map(s=>html`<strong style=${{color:s.color}}>${s.pid==='p1'?'●':'◆'} ${profileLabel(s.pid)}</strong>`)}<small>${time?'min:sec':unit}</small></div>` : html`
        <div class="progress-point">
          <button class="point-detail" onClick=${openSession}>
            <span>${selected===pts.at(-1)?'Latest':'Selected'}${mode==='both' && ' · ' + profileLabel(selected.pid)}</span>
            <strong>${value(selected.y)}</strong>
          </button>
          <div class="point-nav">
            ${prev}
            <span>${date(selected.x)}</span>
            ${next}
          </div>
        </div>
        ${mode==='both' && html`<div class="legend">${series.map(s=>html`<strong style=${{'--series':s.color}}>${s.pid==='p1'?'●':'◆'} ${profileLabel(s.pid)}</strong>`)}</div>`}
        `}
        <svg viewBox="0 0 344 190" role="img" aria-label=${labels[metric]}>
          ${ticks.map(t=>html`<g><line x1=${left} x2="326" y1=${y({y:t})} y2=${y({y:t})} stroke="var(--line-strong)" /><text x=${left-10} y=${y({y:t})+4} text-anchor="end">${format(t)}</text></g>`)}
          ${series.map(s=>{
            const line = s.points.map(p=>x(p)+','+y(p)).join(' ');
            return html`<g style=${{'--series':s.color}}>
              ${metric!=='sets' && s.points.length > 1 && html`
                ${!classic && html`<defs><linearGradient id=${'area-'+s.pid} x1="0" x2="0" y1="0" y2="1">
                  <stop stop-color=${s.color} stop-opacity=${mode==='both' ? .35 : .78} />
                  <stop offset="1" stop-color=${s.color} stop-opacity=".04" />
                </linearGradient></defs>
                <polygon pointer-events="none" points=${x(s.points[0])+',158 '+line+' '+x(s.points.at(-1))+',158'} fill=${'url(#area-'+s.pid+')'} />`}
                <polyline pointer-events="none" points=${line} fill="none" stroke=${classic?s.color:'var(--series-line)'} stroke-width=${classic?2:2.5} stroke-linejoin="round" stroke-dasharray=${s.pid==='p2'?'5 3':'none'} />`}
              ${s.points.map(p=>html`<g transform=${'translate('+x(p)+' '+y(p)+')'} onClick=${()=>pick(p.key)}>
                ${classic ? html`
                  ${selected===p && html`<circle r="9" fill="none" stroke=${p.color} />`}
                  <path d=${s.pid==='p1'?'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0':'M0 -5L5 0L0 5L-5 0Z'} fill=${p.color} stroke="var(--surface)" />
                ` : html`
                  ${selected===p && html`<circle class="point-halo" r="7" fill=${p.color} stroke="white" stroke-width="2.5" />`}
                  <path d=${s.pid==='p1'?'M-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0':'M0 -4L4 0L0 4L-4 0Z'} fill=${selected===p?p.color:'white'} stroke=${selected===p?p.color:'var(--series-line)'} stroke-width="1.5" />
                `}
                <circle r="12" fill="transparent" /></g>`)}
            </g>`;
          })}
          ${dates.map(t=>html`<text text-anchor=${dates.length>2||last===first?'middle':t===first?'start':'end'} x=${x({x:t})} y="180">${axisDate(t)}</text>`)}
        </svg>
        ${classic ? html`<div class="progress-point">${prev}
        <button class="point-detail" onClick=${openSession}>
          <strong style=${{color:selected.color}}>${profileLabel(selected.pid)} · ${value(selected.y)}</strong>
          <small>${stamp(selected.x)}</small>
          <small>${itemText}</small>
        </button>${next}</div>` : range}
      </section>` : html`<p class="footnote">${elapsed ? 'No recorded times in this range. Check off each set as you finish it. Timing needs at least two checkmarks.' : 'No matching sets. Try All or include warm-ups.'}</p>`}
      ${(classic || !selected) && range}
      ${pts.length > 0 && series.map(({pid,color,points})=>{
        if(!points.length) return html`<p class="footnote">${profileLabel(pid)} · No data in this range</p>`;
        if (elapsed) return html`<${TimeStats} pid=${pid} color=${color} points=${points} selected=${selected} />`;
        const start=points[0].y,end=points.at(-1).y,delta=end-start;
        const change=(delta<0?'−':delta>0?'+':'')+value(Math.abs(delta))+(start?' ('+(delta>0?'+':'')+fmtNum(delta/start*100,1)+'%)':'');
        return html`<section class="plot summary-plot"><div class="legend"><strong style=${classic?{color}:{'--series':color}}>${profileLabel(pid)}</strong><span>${change}</span></div>
          <div class="progress-stats">${[['Start',start],['Latest',end],['Best',Math.max(...points.map(p=>p.y))]].map(([k,v])=>html`<div><small>${k}</small><strong>${value(v)}</strong></div>`)}</div></section>`;
      })}
      ${!classic && selected && html`<button class="point-sets" onClick=${openSession}>
        <strong>${profileLabel(selected.pid)} · ${stamp(selected.x)}</strong>
        <span>${itemText}</span>
      </button>`}
    </div>`;
}
