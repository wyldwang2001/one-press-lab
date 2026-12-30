'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ticket = $('ticket'), openButton = $('preview'), stampButton = $('stamp');
  const gate = document.querySelector('.gate');
  const behavior = {
    early: 'Open on pointerdown. Notice which button receives the click that follows.',
    wait: 'Open on pointerdown. Ignore every stamp for 450 ms. Try two quick taps.',
    click: 'Open on the native click. Stamp with the next click, Enter or Space.'
  };
  let mode = 'early', openedAt = 0, state = 'closed';
  let log = [];
  const node = (tag, text) => {
    const n = document.createElement(tag);
    n.textContent = text;
    return n;
  };
  function row(e) {
    const li = document.createElement('li');
    if (['opened','stamped'].includes(e.type)) li.className = 'effect';
    if (e.type === 'ignored') li.className = 'block';
    for (const item of [e.type, e.on, e.via || '—']) li.append(node('span',item));
    return li;
  }
  function record(type,on,via) {
    const entry = {type,on,via};
    log.push(entry);
    if (log.length > 80) log.shift();
    const list = $('live');
    list.append(row(entry));
    if (list.childElementCount > 14) list.firstElementChild.remove();
  }
  function role(target) {
    return target===openButton ? 'preview' : target===stampButton ? 'stamp' : target===gate ? 'gate' : 'outside';
  }
  let tracking = false;
  for (const type of ['pointerdown','pointerup','pointercancel','click','keydown','keyup']) {
    window.addEventListener(type, e => {
      const on = role(e.target);
      if (type === 'pointerdown') tracking = on !== 'outside';
      const end = type === 'pointerup' || type === 'pointercancel';
      if (on === 'outside' && !(end && tracking)) return;
      if (end) tracking = false;
      if (type === 'keydown' || type === 'keyup') {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        record(type,on,e.key === ' ' ? 'Space' : 'Enter');
      } else {
        const kind = ['touch','mouse','pen'].includes(e.pointerType) ? e.pointerType : '';
        record(type,on,kind);
      }
    },true);
  }
  function reveal(e) {
    if (state !== 'closed') return;
    state = 'open';
    openedAt = performance.now();
    record('opened','preview',e.type);
    stampButton.hidden = false;
    openButton.tabIndex = -1;
    $('status').textContent = 'Open. A second activation should stamp it.';
    if (e.type === 'click' && e.detail === 0) stampButton.focus({preventScroll:true});
  }
  openButton.addEventListener('pointerdown', e => {
    if (e.button === 0 && mode !== 'click') reveal(e);
  });
  openButton.addEventListener('click', reveal);
  stampButton.addEventListener('click', e => {
    if (state !== 'open') return;
    if (mode === 'wait' && performance.now()-openedAt < 450) {
      record('ignored','stamp',e.type);
      $('status').textContent = 'Open. The 450 ms guard ignored a click.';
      return;
    }
    state = 'stamped';
    record('stamped','stamp',e.type);
    ticket.classList.add('stamped');
    stampButton.textContent = 'Stamped';
    stampButton.setAttribute('aria-disabled','true');
    $('status').textContent = 'Stamped. Check how many actions it took.';
  });
  function reset(next = mode) {
    mode = next;
    log = [];
    state = 'closed';
    tracking = false;
    openButton.tabIndex = 0;
    stampButton.hidden = true;
    stampButton.textContent = 'Stamp ticket';
    stampButton.removeAttribute('aria-disabled');
    ticket.classList.remove('stamped');
    $('live').replaceChildren();
    $('modeNote').textContent = behavior[mode];
    $('status').textContent = 'Closed. One activation should open it.';
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed',String(button.dataset.mode === mode));
    }
  }
  $('reset').onclick = () => reset();
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => reset(b.dataset.mode));
  reset();
  // The independent input driver only reads these values. The page cannot
  // observe the physical input count from a click or its pointerType.
  window.ticketTrace = () => ({state, events:log.map(e=>({...e}))});

  const data = window.ticketObservations || [];
  if (!data.length) return;
  let engine = 'chromium';
  const descriptions = {
    once:'One tap · on press', fixed:'One tap · on click', pair:'Two taps · on click',
    guard:'Two taps · 450 ms guard', mouse:'One mouse click · on press',
    leave:'Drag out · on press', cancel:'Drag out · on click',
    enter:'Two Enter presses · on click', space:'Two Space presses · on click',
    later:'Two spaced taps · 450 ms guard'
  };
  const choice = $('sample');
  for (const [key,label] of Object.entries(descriptions)) {
    if (data.some(r=>r.test===key)) choice.add(new Option(label,key));
  }
  function show() {
    const record = data.find(r=>r.engine===engine && r.test===choice.value);
    if (!record) return;
    const hide = $('erase').checked;
    $('choiceBlock').hidden = hide;
    const result = ticketContract.assess(hide ? {...record, boundaries:null} : record);
    const box = $('finding');
    box.dataset.flag = result.flag;
    box.replaceChildren(node('small',engine+' '+record.version+' · '+result.flag),
      node('b',result.title),node('p',result.detail));
    $('exampleId').textContent = hide ? 'Raw events' : record.id;
    const list = $('sequence');
    list.replaceChildren();
    const actions = hide ? [{events:record.actions.flatMap(a=>a.events)}] : record.actions;
    actions.forEach((a,i) => {
      const section = document.createElement('section'), events = document.createElement('ol');
      const caption = hide ? 'Input grouping unavailable' : (i+1)+' · '+a.input+' / '+a.intent;
      section.append(node('h3',caption), events);
      for (const e of a.events) events.append(row(e));
      list.append(section);
    });
    list.append(node('small','Recorded final state · '+record.final));
    for (const b of document.querySelectorAll('[data-engine]')) {
      b.setAttribute('aria-pressed',String(b.dataset.engine===engine));
    }
  }
  choice.onchange = show;
  $('erase').onchange = show;
  document.querySelectorAll('[data-engine]').forEach(b=>b.onclick=()=>{engine=b.dataset.engine;show()});
  show();
})();
