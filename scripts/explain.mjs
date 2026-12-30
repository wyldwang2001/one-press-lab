// Compact offline readout, useful for a CI log or an agent. To authenticate
// the archived query records first, run npm run verify.
import {runs,assess,traceLines} from './catalog.mjs';
import {root,readJSON} from './runtime.mjs';
import {join} from 'node:path';
const args=process.argv.slice(2);
const id=args[0]??'w-once';
const r=runs.find(v=>v.id===id);
if(!r || args.length>2 || (args[1] && args[1]!=='--blind')) {
  console.error('Usage: node scripts/explain.mjs <case> [--blind]');
  console.error(runs.map(v=>v.id).join(' ')); process.exitCode=2;
} else {
  const blind=args[1]==='--blind';
  const review=readJSON(join(root,'evidence','review.json'));
  const linked=review.index.filter(item=>item.documents.some(d=>d.record==='contract'||d.record===r.test));
  const result=assess(blind?{...r,boundaries:null}:r);
  console.log(JSON.stringify({
    case:id,observed:r.final,
    grouped:!blind,
    data:blind?r.actions.flatMap(a=>a.events):traceLines(r).split('\n'),
    decision:result,
    evidence:linked.map(item=>({query:item.query,receiptId:item.receiptId,file:'evidence/'+item.key+'.bundle.json'})),
    provenance:'Local trace replay. Run npm run verify to check the bundles and compare the mounted records.'
  },null,2));
}
