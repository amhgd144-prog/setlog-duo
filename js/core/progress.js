import { isWorking, hasLoadRecords, setVolume, est1RM, usesWeight, usesReps, usesTime } from './calc.js';

// allSessions(exerciseId, profileId) supplies newest-first entries. Reduce repeated
// cards to one result per workout before choosing a metric for the opened date.
export function historyTrend(sessions, workout, card, defaultCategory) {
  const category = card.category || defaultCategory;
  const best = new Map();
  const weighted = usesWeight(category);
  const reps = usesReps(category);
  if (!weighted && !reps) return { results: [], reason: 'format' };
  for (const { workoutId, startedAt, entry } of sessions) {
    if (workoutId !== workout.id && startedAt >= workout.startedAt) continue;
    if ((entry.category || defaultCategory) !== category) continue;
    for (const s of entry.sets) {
      if (!isWorking(s)) continue;
      const kg = weighted && Number.isFinite(s.w) && s.w >= 0 ? s.w : null;
      const r = reps && Number.isFinite(s.r) && s.r > 0 ? s.r : null;
      if (reps ? r === null : kg === null) continue;
      const prev = best.get(workoutId);
      if (!prev || (kg ?? -1) > (prev.kg ?? -1) || (kg === prev.kg && r > prev.r)) {
        best.set(workoutId, { id: workoutId, x: startedAt, kg, r });
      }
    }
  }
  const latest = best.get(workout.id);
  if (!latest) return { results: [], reason: 'empty' };
  const ordered = [...best.values()];
  const results = ordered.slice(0, 2).reverse();
  const previous = ordered[1];
  if (!previous) return { results, reason: 'single' };
  const changed = latest.kg !== previous.kg;
  if (changed && (latest.kg === null || previous.kg === null)) return { results, reason: 'mixed' };
  if (!changed && !reps) return { results, reason: 'timed' };
  const points = ordered.filter(p => changed ? p.kg !== null : p.kg === latest.kg)
    .slice(0, 8).reverse().map(p => ({ ...p, y: changed ? p.kg : p.r }));
  return { results, points, metric: changed ? 'weight' : 'reps' };
}

// Group repeated entries by workout ID, never by calendar date.
export function pointsFor(workouts, ex, metric, { warmups=false, since=0, formula }={}) {
  const points = [];
  for (const w of workouts) {
    if (w.startedAt < since) continue;
    const items = [];
    for (const e of w.exercises) {
      if (e.exerciseId !== ex.id) continue;
      const cat = e.category || ex.category;
      for (const [i,s] of e.sets.entries()) {
        if (!warmups && !isWorking(s)) continue;
        let y;
        if (metric === 'time' && usesTime(cat)) y = s.t;
        if (metric === 'reps') y = s.r;
        if (metric === 'volume' && hasLoadRecords(cat)) y = setVolume(s,cat,w.startedAt);
        if (metric === 'rm' && hasLoadRecords(cat)) y = est1RM(s.w,s.r,formula) || null;
        if (['weight','avg','sets'].includes(metric) && usesWeight(cat)) y = s.w;
        if (Number.isFinite(y)) items.push({s,cat,n:i+1,y});
      }
    }
    if (!items.length) continue;
    const base = {x:w.startedAt,id:w.id,name:w.name};
    if (metric === 'sets') {
      for (const item of items) points.push({...base,y:item.y,items:[item]});
    } else {
      const total = items.reduce((sum,a)=>sum+a.y,0);
      const y = metric === 'avg' ? total/items.length : metric === 'volume' ? total : Math.max(...items.map(a=>a.y));
      points.push({...base,y,items});
    }
  }
  return points.sort((a,b)=>a.x-b.x);
}

// Real calendar positions for monthly labels. Short and long spans use dated endpoints.
export function chartDates(first, last) {
  if (first === last) return [first];
  const start = new Date(first), end = new Date(last);
  const months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  if (months < 2 || months > 5) return [first, last];
  const dates = [first];
  for (let i = 1; i < months; i++) {
    const date = +new Date(start.getFullYear(), start.getMonth() + i, Math.min(start.getDate(), 28));
    if ((last - date) / (last - first) >= 0.15) dates.push(date);
  }
  return [...dates, last];
}
