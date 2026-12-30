import '../observations.js';
import '../contract.js';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const runs = globalThis.ticketObservations;
export const assess = globalThis.ticketContract.assess;
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const topics = {
  once:  ['opening', 'One tap overlap with an early reveal', 'Tap the center once. Reveal Stamp on pointerdown, directly above Open. Follow the final click to its actual target. Check the two pointerup targets and the two click pointer types independently.'],
  fixed: ['opening', 'One tap overlap with click activation', 'Tap the same center once. This time only the native click on Open reveals Stamp. The two buttons occupy the same coordinates as in the early reveal.'],
  pair:  ['speed', 'Rapid second tap using click activation', 'Tap twice on the same spot. Let each native click perform one step. Between input calls the driver waits 38 ms plus any execution overhead.'],
  guard: ['speed', 'Rapid second tap with a 450 ms guard', 'Open on pointerdown and discard every attempt to stamp for 450 ms. Tap twice using the same driver sequence as the click-only control. Compare both groups of ignored events.'],
  later: ['speed', 'Delayed second tap with a 450 ms guard', 'Use the same guard. Wait an extra 550 ms before the second tap. Compare the result with two rapid taps, especially the second group.'],
  mouse: ['device', 'Mouse click on the overlapping buttons', 'Use mouse.click at the same center as the touch run. The gate is the common container of Open and Stamp. A gate click has no handler.'],
  leave: ['cancel', 'Mouse release outside after an early reveal', 'Press Open, move beyond both buttons and release. Reveal on pointerdown. Does merely leaving the button undo the change?'],
  cancel:['cancel', 'Mouse release outside with click activation', 'Repeat the same drag away. Open now waits for its own click. Check whether any open effect occurs before release.'],
  enter: ['keys', 'Keyboard Enter activations', 'Focus Open. Press Enter twice, allowing the first native click to move focus to Stamp. Read the order of keyup and click.'],
  space: ['keys', 'Keyboard Space activations', 'Focus Open. Press Space twice under the same focus policy. Compare keyup and click ordering with Enter.']
};
export const rule = [
 '# How to read a ticket trace',
 'The demo starts closed. A deliberate opening action may reveal a stamp button. Only a separate deliberate action on that button should stamp the ticket. Dragging off before release should leave a closed ticket closed.',
 'Use independent driver boundaries and the observed final state. In the compact records, each numbered group is one Playwright input action. Each item is event / target / via. Preview means Open. Gate is the shared container. A dash denotes an absent pointer type. Opened, stamped and ignored are effects. For each effect the via field names its trigger.',
 'A single group containing opened then stamped is a crossed activation. If a second group reaches Stamp and gets ignored, the guard lost an intended action. Use the click target and effects. An event reporting mouse alone cannot distinguish a driver tap from a mouse click.',
 'If the driver grouping, relevant events or final state are missing or inconsistent, withhold a verdict. Do not guess physical intent, infer timing from event adjacency, or generalize beyond these two headless builds. Receipt verification checks which records came back. The input contract is tested separately.',
 'The fixture is synthetic. Playwright 1.62.1 used a 390 by 844 viewport, touch support and device scale 1. OpenAI Codex authored and ran this experiment.'
].join('\n\n')+'\n';

export function traceLines(record) {
  const groups = record.actions.map((a,i) => {
    const stream = a.events.map(e=>[e.type,e.on,e.via || '-'].join('/')).join(' ');
    return (i+1)+' '+a.input+' '+a.intent+' | '+stream;
  });
  return [record.id+' · '+record.engine+' '+record.version, ...groups, 'final '+record.final].join('\n');
}

export function documents() {
  const result = {'contract.md':rule};
  assert.equal(runs.length,2*Object.keys(topics).length);
  for (const [test,[,title,procedure]] of Object.entries(topics)) {
    const pair = runs.filter(r=>r.test===test);
    assert.deepEqual(pair.map(r=>r.id),['c-'+test,'w-'+test]);
    result[test+'.md'] = [
      '# '+title, procedure,
      'Each numbered group is a driver action. Entries are event / target / via.',
      ...pair.map(traceLines)
    ].join('\n\n')+'\n';
  }
  return result;
}

export const searches = [
  {key:'policy',query:'independent driver boundaries',tests:['contract']},
  {key:'one',query:'"one tap overlap"',tests:['once','fixed']},
  {key:'speed',query:'"second tap"',tests:['pair','guard','later']},
  {key:'device',query:'"mouse click on the overlapping buttons"',tests:['mouse']},
  {key:'cancel',query:'"mouse release outside"',tests:['leave','cancel']},
  {key:'keys',query:'keyboard activations',tests:['enter','space']}
];
