import assert from 'node:assert/strict';
import {join} from 'node:path';
import {copyFileSync,mkdirSync,readFileSync,readdirSync} from 'node:fs';
import {build,isolate,root,readJSON,saveJSON,cli} from './runtime.mjs';
import {withReader} from './mount.mjs';
import {decide,identify} from './decide.mjs';
import {digest,searches} from './catalog.mjs';

const runtime=isolate();
const {cwd,run}=runtime;
const make=process.argv[2]==='--record';
assert.ok(process.argv.length===2 || (make && process.argv.length===3));
const dest=make ? join(cwd,'candidate') : join(root,'evidence');
const path=(file)=>join(dest,file);
const built=build(runtime);
const receiver=join(cwd,'receiver');
mkdirSync(receiver);
if (make) {
  mkdirSync(dest);
  saveJSON(path('pin.json'),built.pin);
  copyFileSync(built.image,path('ticket.v5'));
  copyFileSync(built.policy,path('policy.json'));
}
const pin=readJSON(path('pin.json'));
assert.deepEqual(built.pin,pin,'fresh build differs from issued pin');
assert.deepEqual(readFileSync(path('ticket.v5')),readFileSync(built.image));
assert.deepEqual(readFileSync(path('policy.json')),readFileSync(built.policy));
const pack={image:join(receiver,'ticket.v5'),policy:join(receiver,'policy.json'),pin};
copyFileSync(path('ticket.v5'),pack.image);
copyFileSync(path('policy.json'),pack.policy);
const check=(bundle)=>{
  const verify=JSON.parse(run(cli,'receipt','verify',bundle,'--pack',pack.image));
  const cite=JSON.parse(run(cli,'receipt','cite',bundle,'--pack',pack.image));
  assert.equal(verify.ok,true);
  assert.equal(verify.integrity,'record-and-replay');
  assert.equal(verify.decision,'allow');
  assert.equal(verify.byteSha256,pin.sha256);
  assert.equal(verify.stateRoot,pin.stateRoot);
  assert.equal(cite.version,'knolo-verified-answer-v1');
  assert.equal(cite.pack.byteSha256,pin.sha256);
  assert.equal(cite.pack.stateRoot,pin.stateRoot);
  return {verify,cite};
};
const stored=new Map();
// A valid bundle for a different search is insufficient. Bind the request,
// pin and replayed object windows before using any text to score outcomes.
function bind(bundle,spec,fresh) {
  const {receipt}=readJSON(bundle);
  assert.equal(receipt.query,spec.query,'query mismatch');
  assert.equal(receipt.stateRoot,pin.stateRoot);
  assert.equal(receipt.hitCount,spec.tests.length);
  assert.deepEqual(receipt.returned,fresh.map(({objectId,start,end})=>({objectId,start,end})));
  return receipt.receiptId;
}
if(!make)for(const spec of searches) {
  const bundle=path(spec.key+'.bundle.json');
  const outputs=check(bundle);
  for(const kind of ['verify','cite'])assert.deepEqual(outputs[kind],readJSON(path(spec.key+'.'+kind+'.json')));
  stored.set(spec.key,outputs);
}
const allText=[];
const index=[];
await withReader(runtime,pack,async(call,config) => {
  const {results}=await call('knolo_verify');
  assert.equal(results.length,1);
  assert.ok(results[0].valid && results[0].byteSha256===pin.sha256 && results[0].stateRoot===pin.stateRoot);
  for(const spec of searches) {
    const {hits,receipts}=await call('knolo_search',{query:spec.query});
    assert.equal(receipts.length,1);
    const {receiptId}=receipts[0];
    const names=[];
    for (const hit of hits) {
      const {imageId,objectId,stateRoot}=hit;
      assert.equal(hit.receiptId,receiptId);
      assert.equal(stateRoot,pin.stateRoot);
      const obj=await call('knolo_get',{imageId,objectId,stateRoot});
      assert.equal(obj.content,hit.excerpt,'incomplete or different evidence');
      assert.equal(obj.objectId,objectId);
      names.push(identify(obj.content));
      allText.push(obj.content);
    }
    assert.deepEqual(names.sort(),[...spec.tests].sort());
    const name=spec.key+'.bundle.json';
    const file=make ? path(name) : join(cwd,name);
    run(cli,'receipt','export',receiptId,'--config',config,'--out',file);
    const fresh=check(file);
    assert.equal(bind(file,spec,hits),fresh.verify.receiptId);
    if(make) {
      for(const kind of ['verify','cite'])saveJSON(path(spec.key+'.'+kind+'.json'),fresh[kind]);
    }
    const archived=make ? fresh : stored.get(spec.key);
    const id=bind(path(name),spec,hits);
    assert.equal(archived.verify.receiptId,id);
    // Negative control: swap two already valid, unmodified bundles at the
    // application layer. The reader must not use the wrong evidence.
    if(spec.key==='one')assert.throws(()=>bind(path('policy.bundle.json'),spec,hits),/query mismatch/);
    index.push({key:spec.key,query:spec.query,receiptId:id,citation:archived.cite.bundleSha256,
      documents:hits.map(h=>({id:h.objectId,record:identify(h.excerpt),start:h.start,end:h.end}))});
    console.log('verified',spec.key,id,'records',names.join(', '));
  }
});
const verdicts=decide(allText);
assert.equal(verdicts.length,20);
const review={index,verdicts};
if(make)saveJSON(path('review.json'),review);
else assert.deepEqual(readJSON(path('review.json')),review);
for(const file of readdirSync(dest)) {
  const bytes=readFileSync(path(file));
  assert.ok(!bytes.includes(Buffer.from(cwd)) && !bytes.includes(Buffer.from(root)),'unexpected local path');
}
console.log('sha256',digest(readFileSync(pack.image)));
console.log('stateRoot',pin.stateRoot);
console.log('PASS · six query bundles, eleven full records, twenty trace decisions');
if(make)console.log('Candidate only',dest);
