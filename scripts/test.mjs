import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runs,assess,traceLines,topics,documents,digest,searches} from './catalog.mjs';
import {parseTrace,decide} from './decide.mjs';
import {root,readJSON} from './runtime.mjs';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const expected={once:'crossed',fixed:'correct',pair:'pair',guard:'ignored',later:'pair',
  mouse:'correct',leave:'early',cancel:'canceled',enter:'pair',space:'pair'};
const get=id=>structuredClone(runs.find(r=>r.id===id));
const code=r=>assess(r).code;
const events=r=>r.actions[0].events;
const ev=(r,type)=>events(r).find(e=>e.type===type);
const first=r=>r.actions[0];
const at=file=>join(root,'evidence',file);
const review=readJSON(at('review.json'));

test('every pairing, every archived decision and all compact trace fields',()=>{
  assert.equal(runs.length,20);
  assert.equal(new Set(runs.map(r=>r.id)).size,runs.length);
  assert.deepEqual(Object.keys(topics).sort(),Object.keys(expected).sort());
  for(const r of runs) {
    const {mode,test,...observable}=r;
    assert.deepEqual(parseTrace(traceLines(r)),observable);
    assert.equal(code(r),expected[test]);
    assert.equal(code(observable),code(r));
    const row=review.verdicts.find(v=>v.id===r.id);
    assert.deepEqual(row,{id:r.id,result:code(r),withoutBoundaries:'unknown'});
  }
  assert.equal(review.verdicts.length,20);
});
test('changing a description cannot change the outcome',()=>{
  for (const r of runs) assert.equal(code({...r,id:'anonymized',test:'other',engine:null,mode:'unknown'}),code(r));
});
test('same driver action, different release targets and click pointer types',()=>{
  const c=get('c-once'), w=get('w-once');
  assert.deepEqual([ev(c,'pointerup').on,ev(w,'pointerup').on],['preview','stamp']);
  assert.deepEqual([ev(c,'click').via,ev(w,'click').via],['touch','mouse']);
  assert.equal(code(c),code(w));
  // Same reported click type on WebKit, different input and final state.
  const m=get('w-mouse');
  assert.equal(ev(w,'click').via,ev(m,'click').via);
  assert.equal(ev(m,'click').on,'gate');
  assert.notEqual(code(w),code(m));
});
test('rapid genuine second input fails under the timer but passes on click',()=>{
  for(const engine of ['c','w']){
    const [fast,delayed,control]=['guard','later','pair'].map(id=>get(engine+'-'+id));
    assert.deepEqual(first(fast),first(delayed));
    assert.equal(fast.actions[1].events.at(-1).type,'ignored');
    assert.equal(delayed.actions[1].events.at(-1).type,'stamped');
    assert.deepEqual([fast,delayed,control].map(code),['ignored','pair','pair']);
  }
});
test('mouse cancel, Enter and Space cannot be replaced by successful taps',()=>{
  for (const engine of ['c','w']){
    assert.equal(code(get(engine+'-leave')),'early');
    assert.equal(code(get(engine+'-cancel')),'canceled');
    const types=test=>events(get(engine+'-'+test)).map(e=>e.type);
    assert.ok(types('enter').indexOf('click')<types('enter').indexOf('keyup'));
    assert.ok(types('space').indexOf('click')>types('space').indexOf('keyup'));
  }
});
test('all twenty incomplete boundary and final-state records abstain',()=>{
  for (const r of runs) {
    assert.equal(code({...r,boundaries:null}),'unknown');
    assert.equal(code({...r,final:null}),'unknown');
    const lost=get(r.id);
    first(lost).events.shift();
    assert.equal(code(lost),'unknown');
  }
});
test('flattened actions, duplicate triggers and unsupported modalities abstain',()=>{
  const flat=get('w-pair');
  first(flat).events.push(...flat.actions.pop().events);
  assert.equal(code(flat),'unknown');
  for(const bad of [null,{},undefined,{actions:[]},'click'])assert.equal(code(bad),'unknown');
  const bad=get('c-once');
  first(bad).input='hover';
  assert.equal(code(bad),'unknown');
  const double=get('w-fixed');
  events(double).push(ev(double,'click'));
  assert.equal(code(double),'unknown');
});
test('dropping the effect after a click or swapping the trigger cannot yield a pass',()=>{
  const r=get('c-once');
  events(r).pop();
  r.final='open';
  assert.equal(code(r),'unknown');
  const w=get('w-once');
  ev(w,'stamped').via='pointerdown';
  assert.equal(code(w),'unknown');
  const s=get('c-fixed');
  s.final='stamped';
  assert.equal(code(s),'unknown');
});
test('the reader requires the contract and full matching records',()=>{
  const docs=documents();
  const asChunk=name=>'source: ticket/'+name+'.md\nlocator: lines 1-14\n\n'+docs[name+'.md'].trimEnd();
  const policy=asChunk('contract'), trial=asChunk('once');
  assert.throws(()=>decide([trial]),/rule/);
  assert.throws(()=>decide([policy,trial,trial]),/duplicate/);
  assert.throws(()=>decide([policy,trial.slice(0,-1)]));
  assert.equal(decide([policy,trial]).length,2);
});
test('the local archive is internally consistent, full MCP replay is a separate command',()=>{
  const pin=readJSON(at('pin.json'));
  assert.equal(pin.sha256,digest(readFileSync(at('ticket.v5'))));
  const covered=[];
  for (const {key,query,tests} of searches){
    const saved=review.index.find(r=>r.key===key);
    const proof=readJSON(at(key+'.bundle.json'));
    const verify=readJSON(at(key+'.verify.json'));
    const cite=readJSON(at(key+'.cite.json'));
    assert.equal(saved.receiptId,proof.receipt.receiptId);
    assert.equal(saved.receiptId,verify.receiptId);
    assert.equal(saved.citation,cite.bundleSha256);
    assert.equal(saved.query,query);
    assert.equal(proof.receipt.query,query);
    assert.equal(cite.pack.byteSha256,pin.sha256);
    assert.equal(verify.stateRoot,pin.stateRoot);
    assert.ok(verify.ok);
    assert.deepEqual(saved.documents.map(d=>d.record).sort(),[...tests].sort());
    assert.deepEqual(saved.documents.map(({id,start,end})=>({objectId:id,start,end})),proof.receipt.returned);
    covered.push(...tests);
  }
  assert.deepEqual(covered.sort(),['contract',...Object.keys(topics)].sort());
});
