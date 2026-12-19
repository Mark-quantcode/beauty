/* Brin's voice: plays the clips recorded for Brin (brinclips.js is loaded only when she first speaks). */
(function(){
  var CAP={
    welcome:['👋','Hi, I’m Brin! Welcome to Brinvoq. Shop, sell, grow.'],
    back:['💛','Welcome back! Let’s grow your business today.'],
    sale:['🎉','Sale saved! Nice one.'],
    goal:['🏆','You hit your goal today. I’m proud of you!'],
    tour:['🗺️','Let me show you around. It only takes a minute.'],
    tourend:['✅','That’s it! You’re ready. Go and make your first sale.'],
    low:['📦','Heads up, some of your stock is running low.'],
    owes:['🤝','Remember, some customers still owe you money.'],
    market:['🛍️','Looking for something? Let me show you around the shop.'],
    hub:['🎓','Welcome to the Hub! Learn, save and grow.'],
    beauty:['💅','Looking good! Pick a stylist and book your slot.'],
    thanks:['💛','Asante! See you soon.']
  };
  var Q=[],cur=null,cache={},waiting=null,pend=null,pendT=0,box=null;
  function on(){try{return localStorage.getItem('brinvoq_voice')!=='0';}catch(e){return true;}}
  function load(cb){
    if(window.BRIN_CLIPS)return cb();
    if(waiting){waiting.push(cb);return;}
    waiting=[cb];
    var s=document.createElement('script');s.src='brinclips.js';
    s.onload=function(){var w=waiting;waiting=null;w.forEach(function(f){f();});};
    s.onerror=function(){waiting=null;};
    document.head.appendChild(s);
  }
  function url(k){
    if(cache[k])return cache[k];
    var b=atob(window.BRIN_CLIPS[k]),u=new Uint8Array(b.length);
    for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    return(cache[k]=URL.createObjectURL(new Blob([u],{type:'audio/mp4'})));
  }
  function show(k){
    hide();
    if(!document.getElementById('brinv-css')){
      var st=document.createElement('style');st.id='brinv-css';
      st.textContent='#brinv{position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:99999;max-width:92vw;width:max-content;display:flex;align-items:center;gap:10px;background:#fff;color:#0f2a28;border-radius:18px;padding:8px 14px 8px 8px;box-shadow:0 8px 28px rgba(0,0,0,.22);font:600 14px/1.3 system-ui,sans-serif;pointer-events:none;animation:brinvIn .35s cubic-bezier(.2,1.4,.4,1)}#brinv img{width:40px;height:40px;border-radius:50%;object-fit:cover;object-position:50% 20%;flex:none;animation:brinvTalk .5s ease-in-out infinite alternate}#brinv i{font-style:normal;font-size:20px;animation:brinvPop .8s ease-in-out infinite alternate}@keyframes brinvIn{from{opacity:0;transform:translate(-50%,-14px) scale(.9)}to{opacity:1;transform:translate(-50%,0) scale(1)}}@keyframes brinvTalk{to{transform:scale(1.1)}}@keyframes brinvPop{to{transform:scale(1.3) rotate(8deg)}}@media(prefers-reduced-motion:reduce){#brinv,#brinv img,#brinv i{animation:none}}';
      document.head.appendChild(st);
    }
    var c=CAP[k]||['',''];box=document.createElement('div');box.id='brinv';box.setAttribute('role','status');
    var im=document.createElement('img');im.src='brin.webp';im.alt='';im.onerror=function(){im.style.display='none';};
    var sp=document.createElement('span');sp.textContent=c[1];var em=document.createElement('i');em.textContent=c[0];
    box.appendChild(im);box.appendChild(sp);box.appendChild(em);document.body.appendChild(box);
  }
  function hide(){if(box){box.remove();box=null;}}
  function next(){cur=null;hide();if(Q.length){var k=Q.shift();setTimeout(function(){if(!cur)play(k);},700);}}
  function play(k){
    if(!on()||!window.BRIN_CLIPS||!window.BRIN_CLIPS[k])return;
    stopNow();
    var a=new Audio(url(k));cur=a;
    a.onended=function(){if(cur===a)next();};
    a.onerror=function(){if(cur===a)next();};
    var p=a.play();
    show(k);
    if(p&&p.catch)p.catch(function(){if(cur===a){cur=null;hide();}pend=k;pendT=Date.now();});
  }
  function stopNow(){if(cur){try{cur.pause();}catch(e){}cur=null;}hide();}
  function say(k,o){
    if(!on())return;o=o||{};
    load(function(){
      if(o.now){Q=[];play(k);}
      else if(cur){if(Q.indexOf(k)<0)Q.push(k);}
      else play(k);
    });
  }
  function once(k){
    var key='brinv_'+k;
    try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1');}catch(e){}
    var n=0;(function go(){
      if(document.getElementById('splash')&&n++<40)return setTimeout(go,500);
      say(k);
    })();
  }
  function toggle(){
    var v=!on();try{localStorage.setItem('brinvoq_voice',v?'1':'0');}catch(e){}
    if(!v){Q=[];pend=null;stopNow();}
    return v;
  }
  // Browsers only allow sound after a tap, so a line that was blocked plays on the next tap
  document.addEventListener('pointerdown',function(){
    if(pend&&Date.now()-pendT<15000){var k=pend;pend=null;play(k);}else pend=null;
  },true);
  window.BrinV={say:say,once:once,on:on,toggle:toggle,stop:function(){Q=[];pend=null;stopNow();}};
})();
