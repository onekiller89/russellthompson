(() => {
  const topbar = document.querySelector('.top');
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#navigation');
  const links = Array.from(nav.querySelectorAll('a'));
  const sections = links.map(link => document.querySelector(link.hash));
  function closeMenu(open=false){
    topbar.classList.toggle('expanded',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  menu.addEventListener('click',()=>closeMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&topbar.classList.contains('expanded')){closeMenu();menu.focus()}
  });
  topbar.addEventListener('focusout',e=>{if(!topbar.contains(e.relatedTarget))closeMenu()});
  matchMedia('(max-width:860px)').addEventListener('change',()=>closeMenu());
  function scrollState(){
    topbar.classList.toggle('scrolled',scrollY>20);
    const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const current=atEnd?null:sections.filter(s=>s&&s.getBoundingClientRect().top<innerHeight*.33).pop();
    for (let i=0;i<links.length;i++){
      if(current===sections[i]){if(!links[i].hasAttribute('aria-current'))links[i].setAttribute('aria-current','location')}
      else links[i].removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',scrollState,{passive:true});scrollState();
  const clock = document.getElementById('clock');
  const format = new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
  function now(){clock.textContent=format.format(new Date())}
  now(); setInterval(now,1000);
})();

// Local illustrations. These steps never submit work or call the actual agents.
(() => {
  const dialog=document.querySelector('#demo');
  const content=document.querySelector('#demo-content');
  if(!dialog.showModal)return;
  const workflows={
    mind:{
      title:'MegaMind',
      intro:'You’ve saved a talk about reducing deployment failures. Follow one idea from the talk through to a decision.',
      stages:{
        first:['Capture the source','The original link stays with the note so you can check what the speaker actually said.','Saved video','Safer releases with a small pilot group','Extract the note','note'],
        note:['Review the note','The note is searchable in Obsidian. MegaMind separates the idea from a suggested action.','Extracted idea','Release to a small group first. Compare the error rate with the previous release.','Review the suggestion','decision'],
        decision:['Is it worth pursuing?','A suggestion only moves into the work queue if you request it. Even then, it needs a separate approval before an agent can act.','Suggested action','Draft a pilot release checklist for a test environment.','Queue for review','queued','Keep as a note','saved'],
        queued:['Pending approval','You’ve captured a possible piece of work. Nobody has approved a change and nothing has been deployed.','Outcome','One searchable note and one pending request.'],
        saved:['Saved for later','The source and your note are still easy to find. Nothing has been added to your work queue.','Outcome','One searchable note. No new commitments.']
      }
    }
  };
  // All case data is fictional. No model, account or network access is required.
  const cases = [
    {
      title: 'Ticket sales open at 9 am',
      draft: '“Double the booking limit to 800 buyers per minute. Load testing passed at the new limit.”',
      records: [
        ['Test report', 'Passed: 400 buyers per minute. The 800-buyer run stopped before the first transaction.'],
        ['Recovery plan', 'Restore the 400-buyer limit. The duty engineer rehearsed this in two minutes.']
      ],
      approve: false,
      reason: 'The test passed at the old limit. Ask for a completed run at 800 before doubling capacity. A quick rollback won’t prove the new limit works.'
    },
    {
      title: 'An update for five kiosks',
      draft: '“Pilot the new check-in screen on five kiosks. Both ticket types passed & rollback fits the five-minute window.”',
      records: [
        ['Pilot results', 'All five pilot kiosks accepted printed tickets and phone passes. The remaining 35 kiosks are outside this change.'],
        ['Recovery plan', 'The shift lead restored all five pilot kiosks in three minutes during rehearsal. Five minutes are available.']
      ],
      approve: true,
      reason: 'Both ticket types passed and recovery took three of the five minutes available. The evidence supports these five kiosks only, not a wider rollout.'
    },
    {
      title: 'Doors open at 7 pm',
      draft: '“Start the scanner upgrade at 6:45 pm. We can still restore the old version before doors open if checks fail.”',
      records: [
        ['Run sheet', 'Allow five minutes to install and five more to verify. If verification fails, start recovery immediately.'],
        ['Recovery rehearsal', 'The last two restores each took eight minutes. Staff need working scanners by 7 pm.']
      ],
      approve: false,
      reason: 'Verification ends at 6:55 pm. An eight-minute restore ends at 7:03 pm, after doors open. Ask for an earlier start with time to spare.'
    }
  ];
  let round, score;
  function review(answer) {
    const item = cases[round];
    const decided = typeof answer === 'boolean';
    const correct = answer === item.approve;
    if (correct) score++;
    const last = round === cases.length - 1;
    const label = item.approve ? 'Approve the pilot' : 'Send it back';
    content.innerHTML = `
      <p class="category">Fictional case ${round+1} / ${cases.length}</p>
      <h2 id="demo-title">Change Review Lab</h2>
      <div class="progress" aria-hidden="true">${cases.map((_,i)=>'<i class="'+(i<=round?'reached':'')+'"></i>').join('')}</div>
      <h3 tabindex="-1">${item.title}</h3>
      <p class="demo-body"><strong>AI draft</strong>${item.draft}</p>
      ${decided ? `
        <h3>${correct?'Good call':'Look again'}: ${label.toLowerCase()}.</h3>
        <p>${item.reason}</p>
        <p class="demo-body"><strong>${score} of ${round+1} correct</strong>${last?'The draft is a starting point. The source records decide what you can stand behind.':'No real change was made.'}</p>
        <div class="demo-controls">
          <button class="button primary" data-review="next">${last?'Play again':'Next case'}</button>
          <button class="button" data-go="close">Done</button>
        </div>` : `
        <div class="evidence">${item.records.map(([title,body])=>`
          <details><summary>${title}</summary><p>${body}</p></details>`).join('')}</div>
        <p class="review-note" role="status">Check both records, then make your call.</p>
        <div class="demo-controls">
          <button class="button primary" data-review="yes">Approve</button>
          <button class="button" data-review="no">Send back</button>
        </div>`}`;
    const records = Array.from(content.querySelectorAll('details'));
    for (const record of records) {
      record.addEventListener('toggle',()=>{
        if (!record.open || !record.isConnected) return;
        record.classList.add('seen');
        const remaining = records.filter(r=>!r.classList.contains('seen')).length;
        content.querySelector('.review-note').textContent = remaining ? 'One more record to check.' : 'Both records checked. Does the draft hold up?';
      });
    }
    if(dialog.open) content.querySelector(decided?'h3:last-of-type':'h3').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function startLab(){
    round=0; score=0;
    review();
  }
  content.addEventListener('click',e=>{
    const choice=e.target.closest('[data-review]')?.dataset.review;
    if (!choice) return;
    if (choice==='next') {
      if (++round===cases.length) startLab();
      else review();
      return;
    }
    const missing=content.querySelector('details:not(.seen) summary');
    if(missing){
      content.querySelector('.review-note').textContent='Open the highlighted record before deciding.';
      missing.focus();
      return;
    }
    review(choice==='yes');
  });
  let flow;
  function step(key,initial=false){
    const [heading,body,label,value,action,next,alt,other]=flow.stages[key];
    const index=key==='first'?1:!action?4:key==='decision'?3:2;
    content.innerHTML='<p class="category">Interactive example</p><h2 id="demo-title">'+flow.title+'</h2>'+
      '<p>'+flow.intro+'</p><div class="progress" aria-hidden="true">'+
      [1,2,3,4].map(n=>'<i class="'+(n<=index?'reached':'')+'"></i>').join('')+
      '</div><h3 tabindex="-1">'+heading+'</h3><p>'+body+'</p><p class="demo-body"><strong>'+label+'</strong>'+value+'</p>'+
      '<div class="demo-controls"><button class="button primary" data-go="'+(next||'first')+'">'+(action||'Try again')+'</button>'+
      (alt?'<button class="button" data-go="'+other+'">'+alt+'</button>':'')+
      (!action?'<button class="button" data-go="close">Done</button>':'')+'</div>';
    if(!initial)content.querySelector('h3').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  content.addEventListener('click',e=>{
    const go=e.target.closest('[data-go]')?.dataset.go;
    if(go==='close')dialog.close();
    else if(go)step(go);
  });
  dialog.addEventListener('click',e=>{
    const box=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dialog.close();
  });
  document.querySelectorAll('[data-demo]').forEach(btn=>{
    btn.hidden=false;
    btn.addEventListener('click',()=>{
      flow=workflows[btn.dataset.demo];
      const lab=btn.dataset.demo==='review';
      dialog.classList.toggle('ember',lab);
      if(lab) startLab();
      else step('first',true);
      dialog.showModal();
    });
  });
})();
