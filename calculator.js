(() => {
  const calculator = document.querySelector('.calculator');
  const form = calculator.querySelector('form');
  const result = document.querySelector('#total');
  function update(){
    const values = {};
    for(const field of form.querySelectorAll('input')){
      values[field.id] = field.valueAsNumber;
      document.getElementById(field.id+'-value').textContent = field.value+(field.id==='count'?'':' min');
    }
    const perTask=values.before-values.draft-values.review;
    const weekly=Math.abs(perTask)*values.count;
    const hours=Math.floor(weekly/60), minutes=weekly%60;
    const time=[hours?hours+' h':'',minutes?minutes+' min':''].filter(Boolean).join(' ');
    result.textContent=weekly?time+(perTask>0?' saved':' extra')+' per week':'No change in weekly effort';
    result.classList.toggle('negative',perTask<0);
  }
  form.addEventListener('input',update);
  form.addEventListener('reset',()=>requestAnimationFrame(update));
  update();
  calculator.hidden=false;
})();