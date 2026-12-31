// Minimal DOM surface for a component test using the actual vendored Preact runtime.
import test from 'node:test';
import assert from 'node:assert/strict';
class Element {
  constructor(name,data) {this.localName=name;this.nodeType=name?1:3;this.data=data;this.childNodes=[];this.attrs={};this.style={setProperty(){}};this.events={};this.value='';}
  get text(){return this.nodeType===3?this.data:this.childNodes.map(x=>x.text).join(' ')}
  get firstChild(){return this.childNodes[0]}
  get nextSibling(){let a=this.parentNode?.childNodes;return a?a[a.indexOf(this)+1]:null}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k]}
  insertBefore(n,b){if(n.parentNode)n.parentNode.removeChild(n);n.parentNode=this;this.childNodes.splice(b?this.childNodes.indexOf(b):this.childNodes.length,0,n)}
  appendChild(n){this.insertBefore(n,null)}
  removeChild(n){this.childNodes.splice(this.childNodes.indexOf(n),1);n.parentNode=null}
  addEventListener(k,fn){this.events[k.toLowerCase()]=fn}
  removeEventListener(k){delete this.events[k.toLowerCase()]}
  async fire(type) {
    // Preact derives the native event's casing from the element's properties.
    const key = Object.keys(this.l || {}).find(k => k.toLowerCase() === type+'false');
    this.events[type].call(this, { target:this, type:key ? key.slice(0,-5) : type });
    await new Promise(resolve => setImmediate(resolve));
  }
  find(fn){return [...(fn(this)?[this]:[]),...this.childNodes.flatMap(n=>n.find(fn))]}
  querySelector(selector) {
    return selector.startsWith('.') ? this.cls(selector.slice(1))[0] : this.find(n=>n.localName===selector)[0];
  }
  cls(name){return this.find(n=>n.attrs.class?.split(' ').includes(name))}
}
globalThis.document={documentElement:{},createElementNS:(_,name)=>new Element(name),createElement:n=>new Element(n),createTextNode:t=>new Element(null,String(t))};
globalThis.window={addEventListener(){},removeEventListener(){}};
const dir='../setlog/js/';
const {S,emit}=await import(dir+'store.js');
const {nav}=await import(dir+'ui.js');
const {ProgressTab}=await import(dir+'screens/progress.js');
const {WorkoutCard,WorkoutDetailScreen}=await import(dir+'screens/history.js');
const {h,render}=await import(dir+'lib.js');

function make(i, profileId, name, elapsed) {
  const startedAt = Date.now() - 10000000 + i*100000;
  const exercises = [name,'Press'].map((ex,j) => ({
    exerciseId:ex, id:ex,
    sets:(j ? [900] : [10,70,190,70+elapsed]).map((t,k)=>({
      id:i+'s'+j+k, type:j===0 && k===0 ? 'warmup' : 'normal',
      r:8, completedAt:startedAt+t*1000,
    })),
  }));
  return { id:'w'+i, profileId, name:'Workout', startedAt, endedAt:startedAt+3600000, exercises };
}

function renderProgress(newUI, duoEnabled, workouts) {
  nav.tab = 'progress';
  nav.stacks.progress = [];
  Object.assign(S.settings, {newUI, duoEnabled});
  S.exercises = new Map(['Bench','Squat','Press','Unused'].map(id=>[id,{id,category:'reps',name:id}]));
  S.workouts = workouts;
  emit('workouts','exercises','settings');
  const root = new Element('div');
  render(h(ProgressTab,{}),root);
  return root;
}

test('Progress scrolls its heading and keeps the muscle controls available in Solo and Duo', async () => {
  for (const duo of [false, true]) {
    const root = renderProgress(true, duo, []);
    const heading = root.cls('scroll')[0].cls('page-heading')[0];
    assert.match(heading.text, /Progress.*Exercises.*Muscles/);
    const tabs = heading.find(n => n.attrs.role === 'tab');
    await tabs[1].fire('click');
    const controls = root.cls('muscle-controls')[0];
    assert.equal(controls.cls('seg').length, duo ? 1 : 0);
    assert.deepEqual(controls.find(n => n.localName === 'select').map(n => n.attrs['aria-label']), ['Set type', 'Period']);
    const map = root.cls('muscle-plot')[0];
    assert.match(map.text, /Both.*Front.*Back/);
    assert.equal(map.cls('map-tools')[0].find(n => n.localName === 'button').length, 3);
    await tabs[0].fire('click');
    assert.equal(root.cls('muscle-plot').length, 0);
    render(null, root);
  }
});

for (const newUI of [false,true]) {
  test('legacy newUI=' + newUI + ' always renders the same comparison chart and History links', async () => {
    const root = renderProgress(newUI,true,[
      make(3,'p1','Bench',210), make(2,'p2','Squat',155), make(1,'p1','Bench',295),
    ]);
    assert.equal(root.cls('journal-progress').length,1);
    assert.equal(root.cls('point-nav').length,1);
    assert.equal(root.cls('point-sets').length,1);
    const select = root.find(n=>n.localName==='select')[0];
    select.value = 'elapsed';
    await select.fire('change');
    assert.match(root.text,/1:25 shorter/);
    const picker = () => root.cls('pick-ex')[0].fire('click');
    await picker();
    assert.equal(root.cls('performed').length,3);
    assert.doesNotMatch(root.text,/Unused/);
    await picker();
    const first = root.cls('seg')[1].find(n=>n.localName==='button')[0];
    await first.fire('click');
    await picker();
    assert.equal(root.cls('performed').length,2);
    assert.doesNotMatch(root.text,/Squat/);
    await picker();

    const arrow = label => root.find(n=>n.attrs['aria-label']===label+' point')[0].fire('click');
    await arrow('Previous');
    assert.match(root.cls('point-detail')[0].text,/4:55/);
    await arrow('Next');
    const cb = root.find(n=>n.localName==='input')[0];
    cb.checked = true;
    await cb.fire('change');
    assert.match(root.cls('point-detail')[0].text,/4:30/);
    await root.cls('point-detail')[0].fire('click');
    assert.equal(nav.stacks.progress[0].props.id,'w3');
    render(h(WorkoutDetailScreen,{id:'w3'}),root);
    assert.match(root.cls('entry-time')[0].text,/3:30/);
    render(h(WorkoutCard,{w:S.workouts[0]}),root);
    assert.equal(root.cls('exercise-clock')[0].text.trim(),'3:30');
    assert.equal(root.cls('exercise-clock')[1].text.trim(),'—');
    render(null,root);
  });
}

test('no visible workouts hides the picker but keeps the profile switch available in Duo', async () => {
  const workouts = [make(1,'p2','Squat',155)];
  const hidden = renderProgress(false,false,workouts);
  assert.equal(hidden.cls('pick-ex').length,0);
  assert.doesNotMatch(hidden.text,/Squat/);
  render(null,hidden);
  const root = renderProgress(false,true,workouts);
  const profiles = () => root.cls('seg')[1].find(n=>n.localName==='button');
  await profiles()[0].fire('click');
  assert.equal(root.cls('pick-ex').length,0);
  await profiles()[1].fire('click');
  await root.cls('pick-ex')[0].fire('click');
  assert.match(root.text,/Squat/);
  render(null,root);
});

const {WorkoutEditor}=await import(dir+'editor.js');
const {newEntryDraft}=await import(dir+'core/drafts.js');
const {emptyDuoLane}=await import(dir+'core/duo.js');
S.settings.defaultRest=0;
for (const mode of ['solo','duo']) test(mode+' editor timestamps each check and clears it on undo',async () => {
  const root=new Element('div'); S.exercises.set('Bench',{id:'Bench',name:'Bench',category:'reps'});
  const e=newEntryDraft('Bench',2); e.restSec=0;
  for(const s of e.sets) s.r='8';
  const a=e.sets;
  if(mode==='duo'){e.byProfile={p1:emptyDuoLane(a),p2:emptyDuoLane(structuredClone(a))};delete e.sets}
  const draft={mode,kind:'workout',profileId:'p1',exercises:[e],startedAt:Date.now()-30000};
  const show=()=>render(h(WorkoutEditor,{draft,mode:'active',onChange:show}),root);
  show();
  const click=async i=>root.cls('check')[i].fire('click');
  await click(0);assert.ok(a[0].completedAt);
  await click(0);assert.equal(a[0].completedAt,undefined);
  await click(0);
  if(mode==='duo') {
    assert.equal(e.byProfile.p2.sets[0].completedAt,undefined);
    await click(2);assert.ok(e.byProfile.p2.sets[0].completedAt);
  }
  await click(1);
  assert.ok(a[1].completedAt>=a[0].completedAt);
  render(null,root);
});

const {WorkoutTab}=await import(dir+'screens/workout.js');
const {SettingsScreen}=await import(dir+'screens/profile.js');

test('Workout keeps template totals and paired start with legacy flags, Settings has no layout switch', async () => {
  S.active=null;
  S.settings.duoEnabled=true;
  S.settings.showExamples=true;
  S.settings.newUI=false;
  S.settings.classicUI=true;
  S.templates=[];
  const root=new Element('div');
  render(h(WorkoutTab,{}),root);
  assert.equal(root.cls('journal-home').length,1);
  assert.ok(root.cls('tpl-total').length);
  assert.equal(root.cls('tpl-map').length, root.cls('tpl-total').length);
  assert.deepEqual(root.cls('tpl-map')[0].find(n => n.attrs['data-view']).map(n => n.attrs['data-view']), ['front','back']);
  const mode=root.find(n=>n.attrs.id==='start-mode')[0];
  await mode.find(n=>n.localName==='button')[1].fire('click');
  assert.equal(root.cls('start-pair').length,1);
  render(h(SettingsScreen,{}),root);
  assert.equal(root.find(n=>n.attrs.id==='set-new-ui').length,0);
  assert.match(root.text,/Theme/);
  render(null,root);
});

test('all six tabs render their shared layout variants with a hidden partner', async () => {
  S.settings.duoEnabled=false;
  S.activeProfile='p1';
  S.settings.classicUI=true;
  S.settings.newUI=false;
  const tabs=[
    ['workout','home',WorkoutTab],
    ['history','history',(await import(dir+'screens/history.js')).HistoryTab],
    ['profile','profile',(await import(dir+'screens/profile.js')).ProfileTab],
    ['progress','progress',ProgressTab],
    ['exercises','exercises',(await import(dir+'screens/exercises.js')).ExercisesTab],
    ['measure','measure',(await import(dir+'screens/measure.js')).MeasureTab],
  ];
  for(const [tab,variant,Tab] of tabs) {
    nav.tab=tab;
    const root=new Element('div');
    render(h(Tab,{}),root);
    assert.equal(root.cls('journal-'+variant).length,1,tab);
    assert.equal(root.cls('page-heading').length,1,tab);
    assert.equal(root.cls('scroll')[0].cls('page-heading').length,tab === 'progress' ? 1 : 0,tab);
    assert.equal(root.cls('profile-switch').length,0,tab);
    render(null,root);
  }
});

test('History filters linked sessions but graphs use all prior workouts of the owner', async () => {
  const { HistoryTab } = await import(dir+'screens/history.js');
  const current = make(4, 'p1', 'Bench', 120);
  const other = make(3, 'p2', 'Bench', 140);
  const earlier = make(2, 'p1', 'Bench', 150);
  current.templateId = 'lower';
  earlier.name = 'Lower 1';
  other.exercises[0].sets[1].r = 88;
  earlier.exercises[0].sets[1].r = 12;
  nav.tab = 'history';
  nav.stacks.history = [];
  S.activeProfile = 'p1';
  S.settings.duoEnabled = true;
  delete S.settings.historyTrends;
  S.templates = [{ id: 'lower', name: 'Lower 1', exercises: [] }];
  S.workouts = [current, other, earlier];
  S.exercises = new Map(['Press','Bench'].map(id => [id,{ id, name: id, category: 'reps' }]));
  emit('workouts','exercises','settings','templates');
  const root = new Element('div');
  render(h(HistoryTab,{}),root);
  assert.equal(root.cls('wcard').length,2);
  assert.equal(root.cls('history-trend').length,0);
  const select = root.find(n => n.attrs['aria-label'] === 'Filter by template')[0];
  select.value = 'lower';
  await select.fire('change');
  assert.equal(root.cls('wcard').length,1);
  await root.cls('wcard')[0].fire('click');
  assert.equal(nav.stacks.history.at(-1).props.id,current.id);
  select.value = '';
  await select.fire('change');
  assert.equal(root.cls('wcard').length,2);
  S.activeProfile = 'p2';
  render(h(WorkoutDetailScreen,{id:current.id}),root);
  assert.equal(root.cls('history-trend').length,2);
  const preview = root.cls('history-trend')[0];
  assert.match(preview.text,/12 reps/);
  assert.doesNotMatch(preview.text,/88 reps|0 kg/);
  assert.equal(preview.find(n=>n.localName==='circle').length,2);
  S.settings.historyTrends = false;
  render(h(WorkoutDetailScreen,{id:current.id}),root);
  assert.equal(root.cls('history-trend').length,0);
  assert.ok(root.cls('entry-time').length);
  render(null,root);
});

test('History keeps the numeric 1RM on record sets and identifies records separately', () => {
  const root = new Element('div');
  const session = (id, startedAt, w, reps, hold) => ({
    id, profileId:'p1', name:'Push', startedAt, endedAt:startedAt + 30000,
    exercises:[
      { id:id+'p', exerciseId:'press', sets:reps.map((r,i) => ({id:id+i, type:'normal', w, r})) },
      { id:id+'h', exerciseId:'hold', sets:[{id:id+'t', type:'normal', w, t:hold}] },
    ],
  });
  const current = session('current', 100000, 35, [12,10,8], 40);
  current.exercises[0].sets.push({id:'warm', type:'warmup', w:50, r:12});
  S.exercises = new Map([['press',{name:'Press',category:'machine'}],['hold',{name:'Hold',category:'weight_time'}]]);
  S.workouts = [current, session('previous', 50000, 30, [13], 30)];
  Object.assign(S.settings, {unit:'kg', formula:'epley'});
  emit('workouts','exercises','settings');
  render(h(WorkoutDetailScreen,{id:current.id}),root);
  const rows = root.cls('dset');
  assert.deepEqual(rows.map(row => row.cls('r')[0].text.trim()), ['1RM 49','1RM 46.7','1RM 44.3','','']);
  const [press,hold] = root.cls('pr-flag');
  assert.equal(rows[0].cls('pr-flag')[0], press);
  assert.equal(press.text.trim(), 'PR');
  assert.match(press.attrs['aria-label'], /Est\. 1RM, Weight, Set volume/);
  assert.equal(rows[4].cls('pr-flag')[0], hold);
  assert.match(hold.attrs['aria-label'], /Weight, Time/);
  render(null,root);
});

test('muscle history precedes both exercise lists and labels each mapped role across profiles and pages', async () => {
  const { MuscleDetail } = await import(dir+'screens/muscles.js');
  nav.tab = 'progress';
  nav.stacks.progress = [];
  S.settings.duoEnabled = true;
  const names = ['Press','Fly','Hold'];
  S.exercises = new Map(names.map((id, r) => [id, { id, name: id, category: 'reps', muscles: { chest: r } }]));
  const workout = (profileId, count) => ({
    id: profileId + '-upper', profileId, startedAt: Date.now() - 3600000,
    exercises: Array.from({ length: count }, (_, i) => ({
      exerciseId: names[i % 3], id: 'e' + i, sets: [{ type: 'warmup', r: 100 }, { r: 8 + i }],
    })),
  });
  S.workouts = [workout('p1', 17), workout('p2', 1)];
  emit('workouts','exercises','settings');
  const root = new Element('div');
  render(h(MuscleDetail, { k: 'chest', pid: 'p1', days: 7, factor: 0.5, metric: '0' }), root);
  const sections = root.cls('mus-section');
  assert.equal(sections.length, 3);
  for (const section of sections) {
    assert.equal(section.localName, 'details');
    assert.ok('open' in section.attrs);
    assert.equal(section.firstChild.localName, 'summary');
  }
  assert.ok(sections[0].cls('mhistory').length);
  assert.ok(sections[1].cls('direct-exercises').length);
  assert.match(sections[2].firstChild.text, /Contributing exercises/);
  const tags = () => root.cls('mhistory').map(row => row.cls('tag')[0].text);
  assert.match(root.text, /History.*1 session.*Show more.*Direct exercises.*Contributing exercises/);
  assert.equal(tags().length, 15);
  assert.deepEqual(tags().slice(0,3), ['Primary','Secondary','Stabilizer']);
  assert.doesNotMatch(root.text, /100 reps/);
  await root.find(n => n.localName === 'button' && n.text === 'Show more')[0].fire('click');
  assert.deepEqual(tags().slice(15), ['Primary','Secondary']);
  await root.cls('seg')[0].find(n => n.localName === 'button')[1].fire('click');
  assert.deepEqual(tags(), ['Primary']);
  await root.cls('mhistory')[0].fire('click');
  assert.equal(nav.stacks.progress.at(-1).props.id, 'p2-upper');
  S.workouts = [];
  emit('workouts');
  render(h(MuscleDetail, { k: 'chest', pid: 'p1', days: 7, factor: 0.5 }), root);
  assert.match(root.text, /History.*0 sessions.*Direct exercises.*Press/);
  assert.deepEqual(tags(), []);
  render(null, root);
});

test('rankings open above History, keep the selected person and handle missing tiers', async () => {
  const { MuscleDetail } = await import(dir+'screens/muscles.js');
  const { ExerciseRankings } = await import(dir+'screens/rankings.js');
  const { SEED_EXERCISES } = await import(dir+'core/seed.js');
  nav.tab = 'progress';
  nav.stacks.progress = [];
  S.settings.duoEnabled = true;
  S.workouts = [];
  S.exercises = new Map(SEED_EXERCISES.map(e => [e.id, e]));
  const root = new Element('div');
  render(h(MuscleDetail, { k: 'shin', pid: 'p1', days: 7, factor: 0.5 }), root);
  assert.match(root.text, /Exercise rankings.*History.*Direct exercises/);
  await root.cls('seg')[0].find(n => n.localName === 'button')[1].fire('click');
  await root.cls('rank-link')[0].fire('click');
  const screen = nav.stacks.progress.at(-1);
  assert.equal(screen.screen, 'rankings');
  assert.deepEqual(screen.props, { k: 'shin', pid: 'p2' });
  render(h(ExerciseRankings, screen.props), root);
  assert.deepEqual(root.cls('rank-group').map(n => n.attrs['data-tier']), ['S', 'A', 'B']);
  assert.equal(root.cls('rank-row').length, 6);
  assert.match(root.text, /Tibialis anterior.*Low\s+confidence/);
  assert.doesNotMatch(root.text, /Heel Walk|Running/);
  await root.cls('rank-reason')[0].find(n => n.localName === 'button')[0].fire('click');
  assert.equal(nav.stacks.progress.at(-1).screen, 'exercise');
  assert.equal(nav.stacks.progress.at(-1).props.profileId, 'p2');
  S.exercises = new Map();
  render(h(ExerciseRankings, screen.props), root);
  assert.match(root.text, /No rated exercises/);
  render(null, root);
});
