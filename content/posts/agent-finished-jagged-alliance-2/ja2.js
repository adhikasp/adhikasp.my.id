(async()=>{
const map=document.querySelector('.ja-map'),wall=document.querySelector('.ja-wall'),host=map||wall;if(!host)return;
const D=await (await fetch(host.dataset.src)).json();
const css=document.createElement('style');css.textContent=`
.ja{margin:0 calc(-1*var(--bleed)) 1.6rem;font-size:.9rem;line-height:1.45;--r:light-dark(#C8372D,#D9453C);--b:light-dark(#2F6FC4,#4A8AE0);--a:light-dark(#C98500,#C99225);--t:light-dark(#1B9A8A,#1F9C8C);--g:light-dark(#98A39A,#6C7A70);color-scheme:light}
[data-theme=dark] .ja{color-scheme:dark}
.ja .st{position:relative;aspect-ratio:987/845;border-radius:8px;overflow:hidden;background:#15120f}
.ja .st img{position:absolute;inset:0;width:100%;height:100%;max-width:none;margin:0;border-radius:0;opacity:0;transition:opacity .2s}
.ja .st img.on{opacity:1}
.ja .st svg{position:absolute;inset:0;width:100%;height:100%}
.ja .st span{position:absolute;transform:translate(-50%,-50%);color:#fff;font-weight:600;font-size:clamp(10px,2.6vw,14px);text-shadow:0 0 3px #000,0 0 3px #000,0 1px 5px #000;pointer-events:none}
.ja .bar{display:flex;gap:.8rem;align-items:center;margin-top:.7rem}
.ja .bar button{font:inherit;font-weight:600;min-width:5.2rem;min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer}
.ja .bar input{flex:1;min-width:0;min-height:44px;accent-color:var(--accent)}
.ja .num{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-top:.5rem;font-variant-numeric:tabular-nums}
.ja .num b{display:block;font-size:clamp(1.05rem,4.6vw,1.5rem);line-height:1.2;color:var(--text)}
.ja .num,.ja .leg,.ja .why{color:var(--muted)}
.ja .leg{display:flex;flex-wrap:wrap;gap:.3rem 1rem;margin-bottom:.7rem}
.ja .leg i{display:inline-block;width:.75rem;height:.75rem;border-radius:3px;margin-right:.4rem;vertical-align:-1px}
.ja .w{display:grid;grid-template-columns:repeat(auto-fill,minmax(22px,1fr));gap:3px}
.ja .w button{aspect-ratio:1;border:0;padding:0;border-radius:4px;cursor:pointer}
.ja .w button[aria-pressed=true]{outline:3px solid var(--text);outline-offset:1px;position:relative;z-index:1}
.ja .why{min-height:4.4em;margin-top:.8rem}.ja .why b{color:var(--text)}`;
document.head.append(css);
const PL={A9:'Omerta',D13:'Drassen',G8:'Cambria',I8:'Missile site',N4:'Meduna',P3:'Palace'};
const W=987,H=845,xy=s=>[(+s.slice(1)-.5)*W/16,(s.charCodeAt(0)-64.5)*H/16];

if(map){
 const S=D.stays,days=[1,15,27,46,79,92];map.classList.add('ja');
 map.innerHTML=`<div class="st">${days.map(d=>`<img src="/images/ja2-map-day-${d}.avif" alt="" data-d="${d}">`).join('')}<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="rl" fill="#ff3b30" fill-opacity=".55" stroke="#fff" stroke-width="1.5"></g><g fill="none" stroke="#fff" stroke-linejoin="round"><path stroke-opacity=".22" stroke-width="2"/><path stroke-width="4"/></g><circle r="13" fill="#ffc928" stroke="#000" stroke-width="4"/></svg>${Object.entries(PL).map(([k,n])=>{const[x,y]=xy(k);return`<span style="left:${Math.max(7,x/W*100)}%;top:${y/H*100}%;margin-top:${k==='P3'||k==='A9'?'0':'-1.5em'};margin-left:${k==='P3'?'4.6em':k==='A9'?'-4.2em':'0'}">${n}</span>`}).join('')}</div>
 <div class="bar"><button type="button">Play</button><input type="range" min="0" max="${S.length-1}" value="${S.length-1}" aria-label="Move through the campaign"></div>
 <div class="num"><div><b class="d"></b>game day</div><div><b class="n"></b>people</div><div><b class="m"></b>money</div><div><b class="r"></b>reloads</div></div>`;
 const q=s=>map.querySelector(s),sl=q('input'),bt=q('.bar button'),P=S.map((s,i)=>{const[a,b]=xy(s[0]);return[a+((i*37)%7-3)*3,b+((i*53)%7-3)*3]});let cur=S.length-1,tm=0;
 const draw=()=>{const s=S[cur],end=cur===S.length-1,day=Math.floor(s[1]),done=D.reloads.filter(r=>end||r[1]<=day),c={};done.forEach(r=>{if(r[0])c[r[0]]=(c[r[0]]||0)+1});
  let bg=days[0];days.forEach(d=>{if(d<=day)bg=d});map.querySelectorAll('.st img').forEach(i=>i.classList.toggle('on',+i.dataset.d===bg));
  q('.rl').innerHTML=Object.entries(c).map(([k,v])=>{const[x,y]=xy(k);return`<circle cx="${x}" cy="${y}" r="${(6+7*Math.sqrt(v)).toFixed(1)}"/>`}).join('');
  map.querySelectorAll('path').forEach((e,i)=>e.setAttribute('d','M'+P.slice(i?Math.max(0,cur-9):0,cur+1).map(p=>p.join(' ')).join('L')));const z=q('svg>circle');z.setAttribute('cx',P[cur][0]);z.setAttribute('cy',P[cur][1]);
  q('.d').textContent=day;q('.n').textContent=s[2];q('.m').textContent='$'+s[3].toLocaleString('en-US');q('.r').textContent=done.length;
  sl.value=cur;sl.setAttribute('aria-valuetext',`Day ${day}, sector ${s[0]}`)};
 const stop=()=>{clearInterval(tm);tm=0;bt.textContent='Play'};
 sl.oninput=()=>{stop();cur=+sl.value;draw()};
 bt.onclick=()=>{if(tm)return stop();if(cur>=S.length-1)cur=0;bt.textContent='Pause';draw();tm=setInterval(()=>{if(cur>=S.length-1)return stop();cur++;draw()},120)};
 draw()}

if(wall){
 const G=[['F','r','Seen and shot'],['T','b','Its own script slipped'],['XM','a','Explosions and mines'],['G','t','Game bug or rule'],['BIU','g','Bled out, redone or not logged']];
 const gof=c=>G.find(g=>g[0].includes(c));wall.classList.add('ja');
 wall.innerHTML=`<div class="leg">${G.map(g=>`<span><i style="background:var(--${g[1]})"></i>${g[2]} (${D.reloads.filter(r=>g[0].includes(r[2])).length})</span>`).join('')}</div><div class="w">${D.reloads.map((r,i)=>`<button type="button" aria-pressed="false" aria-label="Reload ${i+1}, ${gof(r[2])[2]}" style="background:var(--${gof(r[2])[1]})"></button>`).join('')}</div><div class="why" aria-live="polite"></div>`;
 const b=wall.querySelector('.w'),pick=i=>{const r=D.reloads[i];b.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');b.children[i].setAttribute('aria-pressed','true');
  wall.querySelector('.why').innerHTML=`<b>Reload ${i+1}, around Day ${r[1]}${r[0]?', sector '+r[0]:''}</b><br>${r[3]||gof(r[2])[2]+'.'}`};
 b.onclick=e=>{const x=e.target.closest('button');if(x)pick([...b.children].indexOf(x))};pick(49)}
})();
