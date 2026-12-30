import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {documents,digest} from './catalog.mjs';

export const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const bin=join(root,'node_modules','@knolo');
export const cli=join(bin,'cli','bin','knolo.mjs');
export const box=join(bin,'box','bin','knolo-box.mjs');
export const mcp=join(bin,'mcp','bin','knolo-mcp.mjs');
export const readJSON=file=>JSON.parse(readFileSync(file,'utf8'));
export const saveJSON=(file,value)=>writeFileSync(file,JSON.stringify(value,null,2)+'\n',{flag:'wx'});
export function isolate(parent=tmpdir()) {
  const cwd=mkdtempSync(join(parent,'one-press-'));
  const home=join(cwd,'empty-home');
  const grok=join(home,'empty-data');
  mkdirSync(grok,{recursive:true});
  // No user environment, plugins or home directories are inherited.
  const env={HOME:home,USERPROFILE:home,GROK_HOME:grok,PATH:dirname(process.execPath),NO_COLOR:'1',TZ:'UTC'};
  if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
  const run=(entry,...args)=>execFileSync(process.execPath,[entry,...args],
    {cwd,env,encoding:'utf8',timeout:20000,maxBuffer:4*1024*1024,stdio:['ignore','pipe','pipe']}).trim();
  return {cwd,env,run};
}

export function build(runtime) {
  const {cwd,env,run}=runtime;
  const input=join(cwd,'ticket'), output=join(cwd,'out'), config=join(cwd,'isolated.json');
  mkdirSync(input);
  // The only indexed root is brand new, populated from this fixed catalog.
  const source=documents();
  for (const [name,body] of Object.entries(source)) {
    assert.match(name,/^[a-z]+\.md$/);
    writeFileSync(join(input,name),body,{flag:'wx'});
  }
  saveJSON(config,{output,grokHome:env.GROK_HOME,agents:['box'],agentId:'box',
    scopes:{files:{roots:[input]},skills:{roots:[]},memory:{roots:[]},transcripts:{roots:[]}}});
  run(box,'build','--config',config);
  const {scopes,skipped}=readJSON(join(output,'pins.json'));
  assert.deepEqual(Object.keys(scopes),['files']);
  assert.deepEqual(skipped,[]);
  const {sha256,stateRoot}=scopes.files;
  const image=join(output,'files.v5');
  assert.equal(digest(readFileSync(image)),sha256);
  run(cli,'verify',image);
  return {pin:{sha256,stateRoot},image,policy:join(output,'policy.json'),input,output};
}
