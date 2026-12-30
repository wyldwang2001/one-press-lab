// Optional renderer. Writes a candidate in a new directory, never overwrites
// the bundled observations. No state setters or synthetic DOM dispatch.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const pw = require('playwright');
require('../contract.js');
const root = path.resolve(__dirname,'..');
const dest = fs.mkdtempSync(path.join(process.cwd(),'capture-'));
const cases = [
  ['once','early','touch',1], ['fixed','click','touch',1],
  ['pair','click','touch',2], ['guard','wait','touch',2],
  ['mouse','early','mouse',1], ['leave','early','drag',1],
  ['cancel','click','drag',1], ['enter','click','Enter',2],
  ['space','click','Space',2], ['later','wait','touch',2]
];
const url = pathToFileURL(path.join(root,'index.html')).href;
const out = [];
async function capture(engine) {
  const browser = await pw[engine].launch({headless:true});
  const errors = [];
  try {
    const ctx = await browser.newContext({
      viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1,
      offline:engine==='chromium',serviceWorkers:'block',locale:'en-US'
    });
    await ctx.route(/^https?:/i,r=>{errors.push('external request'); return r.abort()});
    const page = await ctx.newPage();
    page.setDefaultTimeout(4500);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,110))});
    await page.goto(url);
    assert.deepEqual(errors,[]);
    for (const [test,mode,input,times] of cases) {
      await page.locator('[data-mode="'+mode+'"]').click();
      const preview = page.locator('#preview');
      await preview.scrollIntoViewIfNeeded();
      const rect = await preview.boundingBox();
      const x = Math.floor(rect.x+rect.width/2), y = Math.floor(rect.y+rect.height/2);
      const trace = () => page.evaluate(()=>window.ticketTrace());
      const record = {
        id:engine.charAt(0)+'-'+test,engine,version:browser.version(),test,mode,
        boundaries:'driver',actions:[],final:null
      };
      assert.deepEqual(await trace(),{state:'closed',events:[]});
      if (['Enter','Space'].includes(input)) await preview.focus();
      let cursor = 0;
      for (let i=0;i<times;i++) {
        if (i && test === 'later') await page.waitForTimeout(550);
        const group = {input:input==='drag'?'mouse':input,intent:input==='drag'?'cancel':i?'stamp':'open'};
        if (input==='touch') await page.touchscreen.tap(x,y);
        else if (input==='mouse') await page.mouse.click(x,y);
        else if (input==='drag') {
          await page.mouse.move(x,y);
          await page.mouse.down();
          await page.mouse.move(3,y,{steps:4});
          await page.mouse.up();
        } else await page.keyboard.press(input);
        await page.waitForTimeout(38);
        const snap = await trace();
        group.events = snap.events.slice(cursor);
        record.actions.push(group);
        record.final = snap.state;
        cursor = snap.events.length;
      }
      // No late events should be silently assigned to a previous group.
      await page.waitForTimeout(95);
      const tail = await trace();
      assert.deepEqual(tail.events,record.actions.flatMap(a=>a.events));
      assert.equal(tail.state,record.final);
      const shown = await page.locator('#status').textContent();
      assert.ok(shown.toLowerCase().startsWith(tail.state+'.'));
      assert.equal(await page.locator('#ticket.stamped').count(),Number(record.final==='stamped'));
      assert.deepEqual(errors,[]);
      out.push(record);
      console.log(record.id,ticketContract.assess(record).code,record.final);
      if (ticketContract.assess(record).code==='unknown') console.log(JSON.stringify(record.actions));
    }
    await ctx.close();
  } finally { await browser.close() }
}
(async () => {
  await capture('chromium');
  await capture('webkit');
  const serialized = 'globalThis.ticketObservations = '+JSON.stringify(out,null,2)+';\n';
  fs.writeFileSync(path.join(dest,'observations.js'),serialized,{flag:'wx'});
  console.log(path.basename(dest));
  if (globalThis.ticketObservations) return;
  require('../observations.js');
  if (!ticketObservations.length) return;
  let changes = 0;
  for (const row of out) {
    const previous = ticketObservations.find(v=>v.id===row.id);
    if (!previous || JSON.stringify(row)!==JSON.stringify(previous)) {
      console.log('Review the changed trace or build for',row.id);changes++;
    }
  }
  if (changes) process.exitCode=2;
})().catch(e=>{console.error(e);process.exitCode=1});
