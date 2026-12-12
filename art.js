// A deterministic sky, projection of a rippling mesh and an optional point portrait.
(() => {
  const hero = document.querySelector('.hero');
  const photo = document.querySelector('#photo');
  const wave = document.querySelector('#field');
  const cloud = document.querySelector('#cloud');
  const pause = document.querySelector('#motion');
  const mode = document.querySelector('#mode');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const g = wave.getContext('2d');
  const c = cloud.getContext('2d');
  if (!g || !c) return;
  let seed = 179;
  const random = () => (seed = (seed * 16807) % 2147483647)/2147483647;
  const stars = Array.from({length: 860}, () => [random(),random(),.35+random()**3*1.75,random()*6.28]);
  const colours = ['#90efff','#b5d4ff','#878ffd','#9fb7f7','#de90f3'];
  const {sin, cos, PI} = Math;
  let w,h,side,gradient,visible=true,running=!reduce.matches,points=false;
  let mx=0,my=0,rx=0,ry=0,frameId=0,last=0,t=0,start=0;
  function resize() {
    const dpr = Math.min(devicePixelRatio||1,1.75);
    w = wave.clientWidth; h = wave.clientHeight;
    wave.width = Math.round(w*dpr); wave.height = Math.round(h*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
    gradient = g.createLinearGradient(0,0,w,0);
    const slim=w<900;
    const stops=slim?['#53d4ff88','#4a9effbb','#5e89ff66','#8d62ff44','#fa73d8bb']:['#399ae477','#2160a336','#17437c2d','#46dfffbb','#a869ffcc','#ff60cacc'];
    const at=slim?[0,.22,.58,.8,1]:[0,.15,.3,.51,.83,1];
    stops.forEach((colour,i)=>gradient.addColorStop(at[i],colour));
    side=cloud.clientWidth;
    cloud.width=cloud.height=Math.round(side*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function draw() {
    g.clearRect(0,0,w,h);
    for(let i=0; i<(w<700?265:stars.length); i++){
      const [x,y,r,p]=stars[i];
      g.globalAlpha=(.46+.26*sin(t*.6+p))*(w<900?1:.27+.73*x);
      g.fillStyle=colours[i%5];
      g.fillRect(x*w+sin(t*.21+p)*r*4+mx*r*3,y*h+cos(t*.16+p)*r*5+my*r*3,r,r);
    }
    // Project each row of a folded surface onto a sinusoidal path.
    g.fillStyle=gradient;
    const step = w<720?5:6.5, n = w<720?21:32;
    const amp = Math.min(w*.136,h*.21);
    const base = h*(w<900?.59:.689);
    for(let i=0;i<n;i++){
      const z=i/n;
      g.globalAlpha=.32+.56*(1-z);
      for(let j=-step*4;j<w+step*5;j+=step){
        const u=j/w;
        const p=u*PI*3.9+t*.22-z*1.7;
        const x=j+z*18+rx*9*z;
        const y=base+amp*(.53*sin(p)+.29*cos(p*1.7+z*5+t*.24)+1.09*(z-.5)-.83*u+.36+ry*.07);
        const s=(1-z*.64)*(1.25+.83*cos(p+z*4));
        g.fillRect(x,y,s,s);
      }
    }
    g.globalAlpha=1;
    if(points) drawPortrait();
  }
  const particles=[];
  const size=235;
  function samplePortrait(){
    if(particles.length || !photo.naturalWidth) return;
    try{
      const sample=document.createElement('canvas');
      sample.width=sample.height=size;
      const sg=sample.getContext('2d',{willReadFrequently:true});
      sg.drawImage(photo,0,0,size,size);
      const data=sg.getImageData(0,0,size,size).data;
      for(let i=0;i<size*size;i++){
        const k=4*i,r=data[k],g=data[k+1],b=data[k+2];
        const value=Math.max(r,g,b);
        if(value<17)continue;
        const x=(i%size)/size-.487, y=Math.floor(i/size)/size-.41;
        const depth=Math.sqrt(Math.max(0,1-(x/.227)**2-(y/.366)**2));
        const z=.21*depth+.013*(value/255)+.09*Math.exp(-((x*24)**2+(y*12)**2));
        const chroma=value-Math.min(r,g,b);
        const tone=chroma>45?'rgb('+r+','+g+','+b+')':(x<0?'#87ebff':(random()<.42?'#b8beff':'#a379ff'));
        particles.push({x,y,z,tone,p:random()*6.28,intensity:Math.sqrt(value/255),s:random()-.5});
      }
      // Group colours so the browser can batch adjacent dots.
      particles.sort((a,b)=>a.tone<b.tone?-1:a.tone>b.tone?1:0);
    }catch{mode.hidden=true}
  }
  function drawPortrait(){
    c.clearRect(0,0,side,side);
    const a=.09*sin(t*.58)+rx*.28,b=ry*.15;
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    const scatter=running?Math.max(0,1-(t-start)/1.05)**3:0;
    const scale=side/size;
    let prev='';
    for(const p of particles){
      const z=p.z-.117;
      const x=p.x*ca+z*sa;
      const y=p.y*cb-(z*ca-p.x*sa)*sb;
      const s=scale*(.25+p.intensity*.85);
      const ray=scatter*(.10+.6*Math.abs(p.s));
      if(prev!==p.tone) {c.fillStyle=p.tone;prev=p.tone}
      c.globalAlpha=p.intensity;
      c.fillRect((.487+x+ray*cos(p.p))*side,(.41+y+ray*sin(p.p))*side,s,s);
    }
    c.globalAlpha=1;
  }
  function tick(now){
    frameId=0;
    if (!running || !visible || document.hidden) return;
    if(now-last>=1000/32){
      t+=Math.min(.21,(now-last)*.001);
      last=now;rx+=(mx-rx)*.11;ry+=(my-ry)*.11;
      draw();
    }
    frameId=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frameId);
    document.body.classList.toggle('still',!running);
    const label=running?'Pause animation':'Play animation';
    pause.setAttribute('aria-label',label);pause.title=label;
    document.querySelector('#play').setAttribute('d',running?'M8 5v14M16 5v14':'M7 4l12 8-12 8Z');
    if(!running){mx=my=rx=ry=0;t=0;start=-2}
    draw();
    if(running&&visible&&!document.hidden)frameId=requestAnimationFrame(tick);
  }
  mode.addEventListener('click',()=>{
    samplePortrait();
    if(!particles.length)return;
    points=!points;start=t;
    hero.classList.toggle('particle',points);
    mode.setAttribute('aria-pressed',String(points));
    mode.querySelector('span').textContent=points?'Portrait mode':'Particle mode';
    draw();
  });
  hero.addEventListener('pointermove',e=>{
    if(!running)return;
    const rect=cloud.getBoundingClientRect();
    mx=Math.min(1,Math.max(-1,2*(e.clientX-rect.left)/side-1));
    my=Math.min(1,Math.max(-1,2*(e.clientY-rect.top)/side-1));
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{mx=my=0});
  pause.addEventListener('click',()=>{running=!running;sync()});
  reduce.addEventListener('change',e=>{running=!e.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
  new ResizeObserver(resize).observe(wave);
  function enableMode(){if(photo.naturalWidth)mode.hidden=false}
  photo.addEventListener('load',enableMode);
  enableMode(); pause.hidden=false;
  resize(); sync();
})();
