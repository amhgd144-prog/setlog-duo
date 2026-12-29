import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markCompletion, exerciseTimes, editedTimes, timePoints, timeSummary, performedExercises } from '../setlog/js/core/exercise-time.js';
import { copyLastSet, draftEntries, entryToDraft } from '../setlog/js/core/drafts.js';
import { makeBackup, parseBackup } from '../setlog/js/core/backup.js';
import { extractProfileWorkoutDraft, normalizeActiveDraft } from '../setlog/js/core/duo.js';

const base = Date.UTC(2026, 9, 20, 23, 55);
const a = { id:'a', name:'Row', category:'reps' };
const b = { id:'b', name:'Press', category:'reps' };
const defs = new Map([[a.id,a],[b.id,b]]);
const entry = (id, times, key=id) => ({ exerciseId:id, id:key, sets:times.map((sec,i) =>
  ({ id:key+i, type:'normal', r:8, ...(sec == null ? {} : {completedAt:base+sec*1000}) })) });
const workout = (...exercises) => ({ id:'day', profileId:'p1', startedAt:base, endedAt:base+3600000, exercises });
const point = (w, opts) => timePoints([w],a,opts)[0];

test('elapsed time ignores workout boundaries, exercise order, next exercise and set row order',()=>{
  const row = entry('a',[600,310,490]);
  const press = entry('b',[1300,1700]);
  const w = workout(row,press);
  assert.equal(point(w).y,290);
  w.startedAt -= 900000;
  w.endedAt += 800000;
  w.exercises.reverse();
  assert.equal(point(w).y,290);
  assert.equal(exerciseTimes(w).get(press).seconds,400);
  assert.equal(point(workout(row)).y,290);
});
test('working sets by default, optional warm-ups and real elapsed seconds independent of logged duration',()=>{
  const e = entry('a',[20,60,120.75]);
  e.sets[0].type='warmup';
  e.sets[1].t=3000;
  assert.equal(point(workout(e)).y,60.75);
  assert.equal(point(workout(e),{warmups:true}).y,100.75);
  assert.equal(point(workout(e),{since:base+1}),undefined);
});
test('no fictitious times for one set, missing, invalid, identical or out-of-session timestamps',()=>{
  for (const times of [[],[2],[2,2],[2,3,null],[null,null],[-5,3],[1,3601],[NaN,3]]) {
    assert.equal(point(workout(entry('a',times))),undefined);
  }
  assert.equal(point(workout(entry('a',[60,120]),entry('b',[null]))).y,60);
});
test('undo, retick, draft recovery and template isolation',()=>{
  const e=entry('a',[null,null]);
  for(const [i,s] of e.sets.entries()) {s.r='8';markCompletion(s,true,base+(i+1)*30000);}
  markCompletion(e.sets[1],false);
  assert.equal(e.sets[1].completedAt,undefined);
  markCompletion(e.sets[1],true,base+105000);
  const saved=draftEntries(JSON.parse(JSON.stringify(workout(e))),{},defs,{onlyDone:true});
  assert.equal(point(workout(...saved)).y,75);
  assert.ok(entryToDraft(saved[0],{}, {asTemplateTargets:true}).sets.every(s=>!s.completedAt));
});
test('Duo times and skipped lanes stay separate through a recovered finish',()=>{
  const lanes={};
  for(const [pid,sec] of [['p1',125],['p2',260]]) {
    lanes[pid]={sets:entry('a',[5,sec]).sets.map(s=>({...s,r:'8',done:true}))};
  }
  const active=normalizeActiveDraft({...workout(),mode:'duo',kind:'workout',
    exercises:[{id:'shared',exerciseId:'a',byProfile:lanes}]});
  const finished=pid=>draftEntries(extractProfileWorkoutDraft(active,pid),{},defs,{onlyDone:true});
  assert.equal(point(workout(...finished('p1'))).y,120);
  assert.equal(point(workout(...finished('p2'))).y,255);
  active.exercises[0].byProfile.p2.skipped=true;
  assert.equal(finished('p2').length,0);
  assert.equal(point(workout(...finished('p1'))).y,120);
});
test('date edits preserve offsets by ID, fresh rows do not inherit times, JSON round trips',()=>{
  const w=workout(entry('a',[60,125,400]));
  const delta=86400000;
  const edited=draftEntries({exercises:[entryToDraft(w.exercises[0],{})]}, {},defs);
  edited[0].id='a';
  edited[0].sets.reverse();
  const shifted=editedTimes(w,edited,base+delta);
  const copy={...w,exercises:shifted,startedAt:base+delta,endedAt:w.endedAt+delta};
  assert.equal(point(copy).y,340);
  assert.equal(shifted[0].sets[0].completedAt,base+delta+400000);
  assert.equal(w.exercises[0].sets[0].completedAt,base+60000);
  const data={exercises:[a],workouts:[copy],kv:{}};
  assert.equal(point(parseBackup(makeBackup(data,'test')).data.workouts[0]).y,340);
  edited[0].sets[0].id='new';
  assert.equal(editedTimes(w,edited,base)[0].sets[0].completedAt,undefined);
});
test('picker uses only performed history and deduplicates repeated entries, preserves legacy workouts',()=>{
  const w=workout(entry('a',[null]),entry('a',[5,10],'repeat'),entry('b',[]));
  assert.deepEqual(performedExercises([w],defs).map(x=>[x.id,x.sessions]),[['a',1]]);
  assert.deepEqual(performedExercises([],defs),[]);
  const later={...workout(entry('b',[null])),startedAt:base+1000};
  assert.deepEqual(performedExercises([w,later],defs).map(x=>x.id),['b','a']);
});
test('repeated blocks sum measured intervals without the gap, alternating sets are flagged',()=>{
  const repeated=workout(entry('a',[20,60]),entry('a',[300,420],'second'));
  assert.equal(point(repeated).y,160);
  assert.equal(point(repeated).blocks.length,2);
  const superset=workout(entry('a',[10,60,120]),entry('b',[30,90,150]));
  assert.equal(point(superset).overlap,true);
  assert.equal(timePoints([superset],b)[0].overlap,true);
});
test('selected comparisons match set count, block count and interleaving in the chosen profile and range',()=>{
  const ws=[[1,201],[1,10,120],[1,161],[1,121]].map((times,i)=>({
    ...workout(entry('a',times)),id:String(i),startedAt:base+i}));
  const pts=timePoints(ws.reverse(),a);
  assert.equal(pts.length,4);
  const {prev,n,median}=timeSummary(pts);
  assert.deepEqual([prev.y,n,median],[160,3,160]);
  assert.equal(timeSummary(pts,pts[2]).prev.y,200);
  assert.equal(timeSummary(pts,pts[1]).prev,undefined);
  assert.equal(timeSummary(pts.slice(2)).median,140);
});
test('exclude sample exercises and avoid double-counting overlapping duplicate cards',()=>{
  const w=workout(entry('a',[10,90]),entry('a',[15,100],'second'));
  assert.equal(point(w),undefined);
  assert.equal(performedExercises([{...w,sample:true}],defs).length,0);
});
test('copy and accepting unchecked input at Finish never make up timestamps', () => {
  const e = entry('a', [30, 50]);
  for (const s of e.sets) Object.assign(s, { done:true, r:'8' });
  assert.ok(copyLastSet(e.sets, 'reps', {}));
  assert.equal(e.sets[2].completedAt, undefined);
  const checked = draftEntries(workout(e), {}, defs, {onlyDone:true});
  const all = draftEntries(workout(e), {}, defs);
  assert.equal(point(workout(...checked)).y, 20);
  assert.equal(all[0].sets[2].completedAt, undefined);
  assert.equal(point(workout(...all)), undefined);
});

test('interleaving ignores equal endpoints and includes a single intervening check', () => {
  for (const times of [[10,90], [10,20,90]]) {
    const row = entry('a', [10,90]);
    const press = entry('b', times);
    for (const w of [workout(row,press),workout(press,row)]) {
      assert.equal(point(w).overlap, times.length === 3);
      assert.equal(timePoints([w], b)[0].overlap, false);
    }
  }
  assert.equal(point(workout(entry('a',[10,90]),entry('b',[20]))).overlap, true);
});

test('compare only matches and keep separate same-day sessions with identical starts', () => {
  const sessions = [
    workout(entry('a',[10,45,70,90])),
    workout(entry('a',[10,45]),entry('a',[70,90],'repeat')),
    workout(entry('a',[10,45,70,90]),entry('b',[30])),
    workout(entry('a',[10,45,70,100])),
  ].map((w,i)=>({...w,id:String(i)}));
  const points = timePoints(sessions, a);
  assert.equal(points.length, 4);
  const {prev, change, median, n} = timeSummary(points);
  assert.deepEqual([prev.id, change, median, n], ['0',10,85,2]);
});

test('an incomplete repeat suppresses that point and never changes another movement', () => {
  const w = workout(entry('a',[5,10]),entry('a',[35],'repeat'),entry('b',[15,25]));
  assert.equal(point(w), undefined);
  assert.equal(timePoints([w],b)[0].y, 10);
  const invalid = entry('b',[null,null]);
  invalid.sets[0].r = 0;
  invalid.sets[1].done = false;
  assert.deepEqual(performedExercises([workout(invalid)],defs), []);
});

test('500 sessions yield independent sorted observations with no mutation',()=>{
  const history=Array.from({length:500},(_,i)=>({...workout(entry('a',[60,180+i])),
    id:'x'+i,startedAt:base+i})).reverse();
  const pts=timePoints(history,a);
  assert.equal(pts.length,500);
  assert.equal(pts[0].y,120);
  assert.equal(timeSummary(pts).median,369.5);
  assert.equal(history[0].id,'x499');
});
