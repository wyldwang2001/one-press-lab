import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {join} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {mcp,saveJSON} from './runtime.mjs';

// Single-use local stdio client. The receiving side sees only a copy of the
// public files image and its policy. No host configuration is changed.
export async function withReader(runtime,pack,task) {
  const {env,cwd}=runtime;
  const auditDir=join(cwd,'audit');
  mkdirSync(auditDir);
  const config=join(cwd,'reader.json');
  saveJSON(config,{agentId:'ticket-lab',sessionId:'synthetic-replay',auditDir,
    mounts:[{id:'ticket',path:pack.image,...pack.pin,policyPath:pack.policy,
      agents:['ticket-lab'],principal:'box:reader'}]});
  const proc=spawn(process.execPath,[mcp,'--config',config],{cwd,env,stdio:['pipe','pipe','pipe']});
  const done=once(proc,'exit');
  let log='';
  proc.stderr.setEncoding('utf8');
  proc.stderr.on('data',s=>{ log=(log+s).slice(-750) });
  const lines=createInterface({input:proc.stdout})[Symbol.asyncIterator]();
  let serial=0;
  function send(body) {proc.stdin.write(JSON.stringify({jsonrpc:'2.0',...body})+'\n')}
  async function rpc(method,params) {
    const id=++serial;
    send({id,method,params});
    const watchdog=setTimeout(()=>proc.kill(),16000);
    try {
      for (;;) {
        const line=await lines.next();
        if (line.done) throw Error('Server stopped. '+log);
        const response=JSON.parse(line.value);
        if (response.id===undefined) continue;
        assert.equal(response.id,id);
        if (response.error) throw Error(JSON.stringify(response.error));
        return response.result;
      }
    } finally {clearTimeout(watchdog)}
  }
  async function call(name,args={}) {
    const result=await rpc('tools/call',{name,arguments:args});
    if(result.isError) throw Error(result.content[0].text);
    return result.structuredContent ?? JSON.parse(result.content[0].text);
  }
  try {
    await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},
      clientInfo:{name:'ticket-check',version:'1.0.0'}});
    send({method:'notifications/initialized'});
    const {tools}=await rpc('tools/list',{});
    for(const name of ['knolo_status','knolo_search','knolo_get','knolo_verify'])
      assert.ok(tools.some(t=>t.name===name));
    const {mounts}=await call('knolo_status');
    assert.equal(mounts.length,1);
    assert.equal(mounts[0].stateRoot,pack.pin.stateRoot);
    return await task(call,config,auditDir);
  } finally {
    proc.stdin.end();
    const timer=setTimeout(()=>proc.kill(),3000);
    try {await done} finally {clearTimeout(timer)}
  }
}
