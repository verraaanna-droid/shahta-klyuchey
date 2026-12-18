// Общая громкость сайта: кнопка 🔊 в углу + ползунок. Действует на озвучку, звуки ответов и речь браузера.
(function(){
 const KEY='site_volume';let v=parseFloat(localStorage.getItem(KEY));if(!(v>=0&&v<=1))v=0.5;
 // Web Audio: всё, что идёт в динамики, проходит через общий регулятор
 const masters=new WeakMap(),conn=AudioNode.prototype.connect;
 function master(ctx){let g=masters.get(ctx);if(!g){g=ctx.createGain();g.gain.value=v;conn.call(g,ctx.destination);masters.set(ctx,g);all.push(g)}return g}
 const all=[];
 AudioNode.prototype.connect=function(t,...a){if(t&&t instanceof AudioDestinationNode&&!all.includes(this))t=master(t.context);return conn.call(this,t,...a)};
 // <audio> и new Audio()
 const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.volume=v;return play.apply(this,arguments)};
 // речь браузера
 if(window.speechSynthesis){const sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{try{u.volume=v}catch(e){}return sp(u)}}
 function set(x){v=Math.max(0,Math.min(1,x));localStorage.setItem(KEY,v);all.forEach(g=>{try{g.gain.value=v}catch(e){}});document.querySelectorAll('audio,video').forEach(a=>a.volume=v);draw()}
 let btn,box,rng,lbl;
 const icon=()=>v===0?'🔇':v<.4?'🔈':v<.75?'🔉':'🔊';
 function draw(){if(!btn)return;btn.textContent=icon();rng.value=Math.round(v*100);lbl.textContent=Math.round(v*100)+'%'}
 function ui(){const st=document.createElement('style');st.textContent=`
#volb{position:fixed;right:10px;bottom:10px;z-index:9998;width:46px;height:46px;border-radius:50%;border:3px solid #17110c;background:#f3e2b6;font-size:22px;line-height:1;cursor:pointer;box-shadow:0 3px 0 #0006;padding:0}
#volp{position:fixed;right:10px;bottom:64px;z-index:9998;background:#f3e2b6;color:#3b2a1a;border:3px solid #17110c;border-radius:14px;padding:10px 12px;display:none;align-items:center;gap:10px;font:700 15px Verdana,sans-serif;box-shadow:0 3px 0 #0006}
#volp.on{display:flex}#volp{box-sizing:border-box;max-width:calc(100vw - 20px);width:300px;font-size:14px}#volp input{flex:1;min-width:60px;width:auto;margin:0;accent-color:#3d6b2c}#volp b{min-width:40px;text-align:right}#volp button{font:700 13px Verdana,sans-serif;min-height:0;min-width:0;border:2px solid #17110c;border-radius:8px;background:#fff;color:#3b2a1a;cursor:pointer;padding:3px 8px;box-shadow:none;text-shadow:none}
@media print{#volb,#volp{display:none}}`;document.head.appendChild(st);
  btn=document.createElement('button');btn.id='volb';btn.type='button';btn.setAttribute('aria-label','Громкость');btn.title='Громкость';
  box=document.createElement('div');box.id='volp';box.innerHTML='<span>Громкость</span><input type="range" min="0" max="100" step="5" aria-label="Громкость"><b></b><button type="button">Проба</button>';
  rng=box.querySelector('input');lbl=box.querySelector('b');
  rng.oninput=()=>set(rng.value/100);
  box.querySelector('button').onclick=()=>{try{const c=window.__volCtx||(window.__volCtx=new (window.AudioContext||window.webkitAudioContext)());c.resume();const o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.value=.2;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.18)}catch(e){}};
  btn.onclick=e=>{e.stopPropagation();box.classList.toggle('on')};
  document.addEventListener('pointerdown',e=>{if(box.classList.contains('on')&&!box.contains(e.target)&&e.target!==btn)box.classList.remove('on')});
  document.body.appendChild(box);document.body.appendChild(btn);draw()}
 if(document.body)ui();else document.addEventListener('DOMContentLoaded',ui);
 window.siteVolume={get:()=>v,set};
})();
