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
    },
    claw:{
      title:'OpenClaw Operations',
      intro:'A scheduled agent was meant to produce a weekly review. It says the run succeeded. Is the work done?',
      stages:{
        first:['Check the schedule','The job is configured to read this week’s notes and write a summary. A schedule tells us what should happen.','Expected output','A new weekly review linked to its source notes.','Inspect the run','run'],
        run:['The process finished','The service reports success. What evidence would you check before relying on the summary?','Run record','Friday, 4.00 pm. Process exited normally.','Open the report','report','Check the schedule','schedule'],
        schedule:['The schedule is correct','That explains why the process started on time. It still tells you nothing about the contents of the review.','Timing','The job ran in the right window.','Open the report','report'],
        report:['It’s last week’s report','The most recent file is seven days old. The process ran, but there is no evidence that it produced this week’s review.','Verification failed','Flag the missing output and hold the review.','Request a rerun','rerun','Leave flagged','hold'],
        rerun:['Verify the new output','The new file covers this week and includes source links. A person can now check the summary against the notes.','Outcome','A current draft is ready for review. It has not been shared.'],
        hold:['Outstanding work','The incomplete review remains visible until someone investigates. A successful process alone can’t close it.','Outcome','One flagged review. No stale report shared.']
      }
    }
  };
  let flow;
  function step(key,initial=false){
    const [heading,body,label,value,action,next,alt,other]=flow.stages[key];
    const index=key==='first'?1:!action?4:['decision','report'].includes(key)?3:2;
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
      dialog.classList.toggle('ember',btn.dataset.demo==='claw');
      step('first',true);dialog.showModal();
    });
  });
})();
