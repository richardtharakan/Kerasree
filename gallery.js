const reel=document.querySelector('.reel');
if(reel){
const track=reel.querySelector('.reel-track'),cards=[...track.children],bar=reel.querySelector('.reel-bar i');
const still=matchMedia('(prefers-reduced-motion: reduce)');
let step=0,max=0,dist=0,x=0,raf=0;
const target=()=>Math.min(max,Math.max(0,-reel.getBoundingClientRect().top));
function frame(){
  const u=target()/(step||1),n=Math.floor(u),f=u-n,t=(n+f*f*(3-2*f))*step,p=()=>max?x/max:0;x+=(t-x)*.14;if(Math.abs(t-x)<.5)x=t;
  track.style.transform=`translate3d(${-p()*dist}px,0,0)`;
  cards.forEach((c,i)=>c.style.setProperty('--d',Math.min(1,Math.abs(i-p()*(cards.length-1)))));
  bar.style.transform=`scaleX(${p()})`;
  raf=x===t?0:requestAnimationFrame(frame);
  const now=Math.round(x/step);cards.forEach((c,i)=>{const v=c.querySelector('video');if(v&&i!==now&&!v.paused)v.pause()});
}
const kick=()=>{if(!still.matches&&!raf)raf=requestAnimationFrame(frame)};
function size(){
  if(still.matches){reel.style.height='';track.style.transform='';return}
  step=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:1;
  max=step*(cards.length-1);
  dist=Math.max(0,track.scrollWidth-reel.clientWidth);
  reel.style.height=reel.querySelector('.reel-pin').offsetHeight+max+'px';
  kick();
}
const go=i=>scrollTo({top:scrollY+reel.getBoundingClientRect().top+Math.min(cards.length-1,Math.max(0,i))*step,behavior:'smooth'});
reel.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(Math.round(target()/step)+ +b.dataset.go));
let sx=0,sy=0;
track.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
track.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(!still.matches&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))go(Math.round(target()/step)+(dx<0?1:-1))});
track.addEventListener('focusin',e=>{if(!still.matches&&e.target.matches(':focus-visible')){reel.querySelector('.reel-pin').scrollLeft=0;go(cards.indexOf(e.target.closest('figure')))}});
const zoom=document.querySelector('.zoom');
track.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const big=zoom.querySelector('img');big.src=a.href;big.alt=a.querySelector('img').alt;zoom.showModal()});
zoom.onclick=()=>zoom.close();
addEventListener('scroll',kick,{passive:true});addEventListener('resize',size);still.addEventListener('change',size);size();
}
