// This contract only applies to the two-step ticket demo. The driver declares
// the boundaries. Never infer the number of inputs from elapsed time.
(function (scope) {
  'use strict';
  const messages = {
    crossed: ['fail', 'One input stamped the ticket', 'The press opened the ticket. A click then reached the stamp button within that same driver action.'],
    ignored: ['fail', 'A second input was lost', 'A separate activation reached the stamp button, but the time guard dropped it.'],
    early: ['fail', 'The ticket opened too early', 'Moving off the control before release should have left it closed.'],
    correct: ['pass', 'The ticket is open', 'The opening action did not apply a stamp.'],
    pair: ['pass', 'Two deliberate actions', 'One action opened the ticket. A separate action stamped it once.'],
    canceled: ['pass', 'Release canceled', 'The pointer moved off before release. The ticket stayed closed.'],
    unknown: ['review', 'Input count unknown', 'The available trace cannot support this decision. Keep the driver boundaries and record the final state.']
  };
  const report = code => {
    const [flag,title,detail] = messages[code];
    return {code,flag,title,detail};
  };
  const sources = ['touch','mouse','Enter','Space'];
  const allowedEvents = new Set(['pointerdown','pointerup','pointercancel','click','keydown','keyup','opened','stamped','ignored']);
  const effects = new Set(['opened','stamped','ignored']);
  function assess(record) {
    const review = () => report('unknown');
    if (!record || record.boundaries !== 'driver' || !Array.isArray(record.actions)) return review();
    const groups = record.actions;
    if (groups.length < 1 || groups.length > 2) return review();
    if (!['closed','open','stamped'].includes(record.final)) return review();
    const outcomes = [];
    let state = 'closed';
    for (const [i,action] of groups.entries()) {
      if (!action || !sources.includes(action.input) || !Array.isArray(action.events)) return review();
      const cancel = action.intent === 'cancel' && action.input === 'mouse' && groups.length === 1;
      if (!cancel && action.intent !== (i ? 'stamp' : 'open')) return review();
      const events = action.events;
      if (!events.length || events.some(e => !e || !allowedEvents.has(e.type) ||
          !['preview','stamp','gate','outside'].includes(e.on))) return review();
      const count = kind => events.filter(e => e.type === kind).length;
      const start = i ? 'stamp' : 'preview';
      const key = ['Enter','Space'].includes(action.input);
      const down = key ? 'keydown' : 'pointerdown';
      const up = key ? 'keyup' : 'pointerup';
      const permitted = new Set([down,up,'click',...effects]);
      if (events[0].type !== down || events[0].on !== start || events.some(e=>!permitted.has(e.type)) ||
          count(down) !== 1 || count(up) !== 1 || count('click') !== (cancel ? 0 : 1)) return review();
      if (key && events.some(e => (e.type === up || e.type === down) && e.via !== action.input)) return review();
      if (!key && events[0].via !== action.input) return review();
      const release = events.findIndex(e=>e.type === up);
      const click = events.findIndex(e=>e.type === 'click');
      if (!key && events[release].via !== action.input) return review();
      if (cancel ? events[release].on !== 'outside' : ((!key || action.input === 'Space') && release > click)) return review();
      if (!cancel) {
        const target = events[click].on;
        if (target === 'outside' || (i === 1 && target !== 'stamp')) return review();
        if (target === 'gate' && (action.input !== 'mouse' || events[release].on !== 'stamp')) return review();
        // A click on Stamp with no observed effect is ambiguous. A missing
        // log line must not turn a double activation into a passing result.
        if (target === 'stamp' && !['ignored','stamped'].includes(events[click+1]?.type)) return review();
      }
      const changes = [];
      for (let n = 0; n < events.length; n++) {
        const e = events[n];
        if (!effects.has(e.type)) continue;
        const trigger = events[n-1];
        if (!trigger || !['pointerdown','click'].includes(trigger.type) || trigger.on !== e.on ||
            trigger.type !== e.via) return review();
        if (e.type === 'opened') {
          if (state !== 'closed' || e.on !== 'preview') return review();
          state = 'open';
        } else {
          if (state !== 'open' || e.on !== 'stamp' || trigger.type !== 'click') return review();
          if (e.type === 'stamped') state = 'stamped';
        }
        changes.push(e.type);
      }
      if (!cancel && changes.length === 0) return review();
      outcomes.push(changes.join('+'));
    }
    if (state !== record.final) return review();
    if (groups[0].intent === 'cancel') {
      if (outcomes[0] === '') return report('canceled');
      return outcomes[0] === 'opened' ? report('early') : review();
    }
    if (outcomes[0] === 'opened+stamped' && groups.length === 1) return report('crossed');
    if (!['opened','opened+ignored'].includes(outcomes[0])) return review();
    if (groups.length === 1) return report('correct');
    if (outcomes[1] === 'ignored') return report('ignored');
    return outcomes[1] === 'stamped' ? report('pair') : review();
  }
  scope.ticketContract = Object.freeze({assess});
})(globalThis);
