import assert from 'node:assert/strict';
import {assess,documents,topics} from './catalog.mjs';

export function identify(text) {
  const match=/^source: ticket\/([a-z]+)\.md\nlocator: lines 1-([0-9]+)\n\n/.exec(text);
  assert.ok(match,'retrieved record has no supported source locator');
  const name=match[1];
  const source=documents()[name+'.md'];
  assert.ok(source,'record is outside the experiment');
  // Recompute the content from the accompanying driver observations.
  assert.equal(text.slice(match[0].length),source.trimEnd());
  return name;
}

// Decode only the evidence read back through knolo_get. Mode names, source
// filenames and expected verdicts are not inputs to the behavior classifier.
export function parseTrace(s) {
  const [head,...lines]=s.trim().split('\n');
  const [,id,engine,version]=/^([cw]-[a-z]+) · (chromium|webkit) ([.0-9]+)$/.exec(head) ?? [];
  assert.ok(id && engine && version,'missing trace label');
  const [,final]=/^final (closed|open|stamped)$/.exec(lines.pop()) ?? [];
  assert.ok(final,'missing final observation');
  const actions=lines.map((line,i)=>{
    const [,index,input,intent,stream]=/^(\d+) (\w+) (\w+) \| (.*)$/.exec(line) ?? [];
    assert.equal(Number(index),i+1,'driver grouping lost');
    const events=stream.split(' ').map(tag=>{
      const parts=tag.split('/');
      assert.equal(parts.length,3);
      return {type:parts[0],on:parts[1],via:parts[2]==='-'?'':parts[2]};
    });
    return {input,intent,events};
  });
  return {id,engine,version,boundaries:'driver',actions,final};
}

export function decide(fetched) {
  const texts=new Map();
  for(const text of fetched) {
    const key=identify(text);
    assert.ok(!texts.has(key),'duplicate retrieved evidence');
    texts.set(key,text);
  }
  assert.ok(texts.has('contract'),'retrieve the rule before scoring');
  const output=[];
  for (const test of Object.keys(topics)) {
    if(!texts.has(test)) continue;
    const parts=texts.get(test).split('\n\n').slice(-2);
    for(const [i,part] of parts.entries()) {
      const trace=parseTrace(part);
      assert.equal(trace.id,['c-','w-'][i]+test);
      const verdict=assess(trace);
      assert.notEqual(verdict.flag,'review','unexpected evidence gap');
      const blind=assess({...trace,boundaries:null});
      assert.equal(blind.code,'unknown');
      output.push({id:trace.id,result:verdict.code,withoutBoundaries:blind.code});
    }
  }
  return output;
}
