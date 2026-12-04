/* ONJJEM Christmas decorations: corner holly, tinsel, twinkling lights round the logo, Santa hat on Jemzi */
(function(){
  if (window.__xd) return; window.__xd = 1;
  var css = `
  .xd-corner{position:fixed;z-index:40;pointer-events:none;width:clamp(86px,22vw,170px);height:auto;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
  .xd-tl{top:0;left:0}.xd-tr{top:0;right:0;transform:scaleX(-1)}
  .xd-bl{bottom:0;left:0;transform:scaleY(-1);width:clamp(70px,16vw,120px)}.xd-br{bottom:0;right:0;transform:scale(-1,-1);width:clamp(70px,16vw,120px)}
  .xd-tinsel{position:absolute;left:0;right:0;top:0;height:14px;pointer-events:none;z-index:5;background:repeating-linear-gradient(115deg,#d4af37 0 7px,#c0392b 7px 14px,#1f8f4a 14px 21px,#f5d78e 21px 28px);opacity:.9;border-radius:0 0 40% 40%/0 0 100% 100%;box-shadow:0 3px 6px rgba(0,0,0,.4)}
  .l-header .l-logo{position:relative;font-size:clamp(3rem,13vw,4.6rem)!important;letter-spacing:.12em!important;padding:1.4rem 1.6rem 1.2rem!important;margin:0 0 .9rem!important}
  .l-header .l-jemzi{width:clamp(70px,18vw,92px)!important;height:clamp(70px,18vw,92px)!important;position:relative}
  .xd-hat{position:absolute;pointer-events:none;width:clamp(52px,13vw,70px);z-index:6}
  .xd-bulb{position:absolute;width:11px;height:14px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;pointer-events:none;z-index:6;animation:xdTw 1.6s ease-in-out infinite}
  .xd-bulb::before{content:"";position:absolute;left:3px;top:-4px;width:5px;height:5px;background:#555;border-radius:1px}
  @keyframes xdTw{0%,100%{opacity:1;filter:brightness(1.3) drop-shadow(0 0 6px currentColor)}50%{opacity:.35;filter:none}}
  @media (prefers-reduced-motion:reduce){.xd-bulb{animation:none}}
  `;
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var holly='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><defs><path id="l" d="M0 0 C14-18 40-18 56 0 C40 18 14 18 0 0Z"/></defs><g fill="#1b6b35" stroke="#0e4222" stroke-width="2"><use href="#l" transform="translate(12 18) rotate(35) scale(1.1)"/><use href="#l" transform="translate(12 18) rotate(75) scale(1.0)"/><use href="#l" transform="translate(12 18) rotate(10) scale(.95)"/><use href="#l" transform="translate(40 8) rotate(55) scale(.8)"/></g><g fill="#d3202a" stroke="#7d0f16" stroke-width="2"><circle cx="30" cy="46" r="9"/><circle cx="44" cy="38" r="9"/><circle cx="40" cy="54" r="9"/></g><g fill="#fff" opacity=".7"><circle cx="27" cy="43" r="2.5"/><circle cx="41" cy="35" r="2.5"/><circle cx="37" cy="51" r="2.5"/></g><path d="M0 70 Q40 110 90 70 T160 40" fill="none" stroke="#d4af37" stroke-width="5" stroke-dasharray="2 5" stroke-linecap="round"/></svg>';
  var hat='<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><path d="M8 62 C10 20 45 2 88 34 C80 28 72 30 70 40 C72 50 80 58 92 62 Z" fill="#d3202a" stroke="#7d0f16" stroke-width="3"/><rect x="2" y="56" width="92" height="20" rx="10" fill="#fff" stroke="#ddd" stroke-width="2"/><circle cx="88" cy="34" r="10" fill="#fff" stroke="#ddd" stroke-width="2"/></svg>';
  function add(cls,html){var d=document.createElement('div');d.className='xd-corner '+cls;d.innerHTML=html;document.body.appendChild(d)}
  add('xd-tl',holly);add('xd-tr',holly);add('xd-bl',holly);add('xd-br',holly);
  function setup(){
    var logo=document.querySelector('.l-header .l-logo'); if(!logo) return;
    var head=logo.closest('.l-header'); head.style.position='relative';
    if(!head.querySelector('.xd-tinsel')){var t=document.createElement('div');t.className='xd-tinsel';head.insertBefore(t,head.firstChild)}
    logo.querySelectorAll('.xd-bulb,.xd-hat').forEach(function(n){n.remove()});
    var w=logo.offsetWidth,h=logo.offsetHeight,cols=['#ff3b30','#ffd60a','#34c759','#0a84ff','#ff9f0a'],pts=[],i,n;
    var stepx=24,stepy=24,nx=Math.max(6,Math.round(w/stepx)),ny=Math.max(3,Math.round(h/stepy));
    for(i=0;i<=nx;i++){var x=i/nx*w,s=Math.sin(i/nx*Math.PI);pts.push([x,2+s*5]);pts.push([w-x,h-4-s*5])}
    for(i=1;i<ny;i++){pts.push([2,i/ny*h]);pts.push([w-13,i/ny*h])}
    pts.forEach(function(p,k){var b=document.createElement('span');b.className='xd-bulb';var c=cols[k%5];b.style.cssText='left:'+p[0]+'px;top:'+p[1]+'px;background:'+c+';color:'+c+';animation-delay:'+((k%5)*.3)+'s';logo.appendChild(b)});
    var j=logo.querySelector('.l-jemzi');
    if(j){var hd=document.createElement('div');hd.className='xd-hat';hd.innerHTML=hat;hd.style.left=(j.offsetLeft+j.offsetWidth/2-6)+'px';hd.style.top=(j.offsetTop-j.offsetHeight*0.36)+'px';hd.style.transform='rotate(14deg)';logo.appendChild(hd)}
  }
  function go(){setup();setTimeout(setup,600);setTimeout(setup,1800)}
  if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
  window.addEventListener('resize',setup);
})();

(function(){
  if(location.pathname.indexOf('/us')!==0||window.__snow)return;window.__snow=1;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:39';document.body.appendChild(c);
  var x=c.getContext('2d'),W,H,f=[],n=45;
  function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);
  for(var i=0;i<n;i++)f.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3.5,s:.5+Math.random()*1.3,d:Math.random()*6});
  (function t(){x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.85)';f.forEach(function(p){p.y+=p.s;p.d+=.02;p.x+=Math.sin(p.d)*.6;if(p.y>H){p.y=-5;p.x=Math.random()*W}x.beginPath();x.arc(p.x,p.y,p.r,0,6.3);x.fill()});requestAnimationFrame(t)})();
})();
