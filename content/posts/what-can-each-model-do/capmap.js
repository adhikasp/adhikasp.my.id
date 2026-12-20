(function(){
const css=`
.cm{--w:min(1240px,calc(100vw - 24px));width:var(--w);margin:1.75rem 0 1rem calc(50% - var(--w)/2);font:13px/1.35 Inter,system-ui,sans-serif;color:#1f2328;background:#fcfcfb;border:1px solid #e1e1dc;border-radius:12px;padding:10px;box-sizing:border-box}
.cm *{box-sizing:border-box}
.cm button,.cm select,.cm input[type=search]{font:inherit;font-size:13px;color:#1f2328;background:#fff;border:1px solid #d4d4cf;border-radius:8px;padding:5px 8px;margin:0;width:auto;height:auto;min-height:30px}
.cm button{cursor:pointer}.cm button:hover{border-color:#2a78d6}
.cm .bar{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-bottom:8px}
.cm .lens{display:flex;gap:0}.cm .lens button{border-radius:0;margin-left:-1px}.cm .lens button:first-child{border-radius:8px 0 0 8px;margin:0}.cm .lens button:last-child{border-radius:0 8px 8px 0}
.cm .lens button.on{background:#2a78d6;color:#fff;border-color:#2a78d6;position:relative}
.cm .lbl{color:#6b7280;font-size:12px}
.cm .panel{border:1px solid #e6e6e2;border-radius:10px;padding:8px;margin-bottom:8px;background:#fff}
.cm .chips{display:flex;flex-wrap:wrap;gap:4px}
.cm .chip{display:inline-flex;gap:5px;align-items:center;border:1px solid #d4d4cf;border-radius:14px;padding:2px 9px;cursor:pointer;font-size:12px;background:#fff;user-select:none}
.cm .chip.on{background:#eaf1fb;border-color:#2a78d6}.cm .chip.off{opacity:.4}.cm .chip.out{opacity:.25;text-decoration:line-through}
.cm .pb{border:1px solid #d4d4cf;background:#fff;border-radius:14px;padding:2px 10px;font-size:12px;cursor:pointer}.cm .pb.on{background:#2a78d6;color:#fff;border-color:#2a78d6}.cm .cust{margin-top:6px;font-size:12px;color:#6b7280}.cm .cust summary{cursor:pointer}.cm .pb:hover{background:#eaf1fb;border-color:#2a78d6}.cm .chip small{color:#6b7280}
.cm .row2{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:8px}
.cm .rg{display:flex;align-items:center;gap:6px}
.cm input[type=range]{width:120px;margin:0;padding:0;height:auto;accent-color:#2a78d6}
.cm .crumb{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:2px 0 8px;font-size:13px}
.cm .crumb a{color:#2a78d6;cursor:pointer;text-decoration:none;padding:2px 4px;border-radius:5px}.cm .crumb a:hover{background:#eaf1fb}
.cm .crumb b{padding:2px 4px}
.cm .main{display:flex;flex-direction:column;gap:10px}
.cm .hm{overflow:auto;max-height:76vh;border:1px solid #e6e6e2;border-radius:10px;background:#fff;position:relative}
.cm .gr{display:grid;align-items:center}
.cm .hd{position:sticky;top:0;z-index:3;background:#fff;border-bottom:1px solid #e6e6e2}
.cm .hd .mh{min-width:0;font-size:10.5px;line-height:1.15;text-align:center;padding:3px 1px;overflow:hidden}
.cm .hd .mh b{display:block;font-size:11px}.cm .hd .mh span{color:#6b7280;display:block}
.cm .tier{font-size:10px;text-align:center;color:#fff;padding:1px 0;white-space:nowrap;overflow:hidden}
.cm .r{border-bottom:1px solid #f0f0ec;min-height:24px}
.cm .r:hover{background:#f5f8fc}
.cm .r.sel{background:#eef3fb}
.cm .nm{padding:2px 8px;cursor:pointer;display:flex;gap:6px;align-items:baseline;min-width:0;position:sticky;left:0;background:inherit;z-index:2}
.cm .r .nm{background:#fff}.cm .r:hover .nm{background:#f5f8fc}.cm .r.sel .nm{background:#eef3fb}
.cm .nm .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cm .nm .k{color:#6b7280;font-size:11px;flex:none}
.cm .nm .go{color:#2a78d6;flex:none}
.cm .nm .pp{color:#9aa0aa;font-size:10.5px;flex:none;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cm .c{height:22px;margin:1px;border-radius:3px;font-size:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-variant-numeric:tabular-nums;position:relative}
.cm .c.ok{box-shadow:inset 0 0 0 2px #1f2328}
.cm .c.px{background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.35) 0 2px,transparent 2px 5px)}
.cm .c.cl::after{content:"";position:absolute;inset:0;border:1.5px dotted rgba(0,0,0,.55);border-radius:3px}
.cm .c.na{background:#f0f0ec!important;color:#aaa}
.cm .cheap{font-size:11.5px;padding:0 8px;white-space:nowrap}.cm .cheap small{color:#6b7280}
.cm .cheap.none{color:#b4552d}
.cm .side{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:start}@media(max-width:760px){.cm .side{grid-template-columns:minmax(0,1fr)}}.cm .det:empty{display:none}
.cm svg{display:block;width:100%;height:auto;background:#fff;border:1px solid #e6e6e2;border-radius:10px}
.cm svg text{font:10px Inter,system-ui,sans-serif;fill:#555}
.cm .det{font-size:12.5px;border:1px solid #e6e6e2;border-radius:10px;padding:8px 10px;background:#fff}
.cm .det h4{margin:0 0 4px;font-size:13.5px}.cm .det p{margin:3px 0;color:#444}
.cm .det .chip{font-size:11px;padding:1px 7px}
.cm .legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:-4px;font-size:11.5px;color:#555;align-items:center}
.cm .legend i{display:inline-block;width:14px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:4px}
.cm .tip{position:fixed;z-index:50;pointer-events:none;max-width:300px;background:#fff;border:1px solid #bbb;border-radius:8px;padding:6px 9px;box-shadow:0 4px 18px #0003;font-size:12px}
.cm .tip .m{color:#666;font-size:11px}
.cm{overflow-x:hidden}.cm select{max-width:100%}.cm .rg{flex-wrap:wrap;max-width:100%}.cm .panel,.cm .hm,.cm .side,.cm .main>*{min-width:0;max-width:100%}.cm .chips{max-width:100%}.cm .bar>*{max-width:100%}@media(max-width:600px){.cm .nm .k,.cm .nm .pp{display:none}.cm .nm .t{white-space:normal;font-size:11.5px;line-height:1.15}.cm .r{min-height:30px}.cm .fac .rg{width:100%}.cm .fac select{flex:1}.cm .c{font-size:9px}}
.cm .empty{padding:20px;color:#6b7280}
.cm .count{color:#6b7280;font-size:12px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.querySelector('.cm');
const LENS=[['fields','Field'],['occs','Occupation'],['skill','Skill'],['grp','Benchmark']];
const SRC={tb41:'Terminal-Bench 4.1',tbs:'Terminal-Bench-Science',swe:'SWE issue benchmarks (pooled)',aa:'Professional-domain evals'};
const TIERS=[['chat-grade',0,27,'#8a8f98'],['solid tool user',27,45,'#6a8fc4'],['strong generalist',45,56,'#2a78d6'],['frontier',56,999,'#1b3f7a']];
fetch(root.dataset.src).then(r=>r.json()).then(init);
function init(D){
const M=D.models,K=M.length;
const L=D.leaves;
L.forEach(l=>{l.grp=[SRC[l.src]+' › '+l.cluster];l.skill=[l.skill];});
const S={lens:'fields',path:[],q:'',flat:false,thr:0.8,sort:'easy',rowf:'all',sel:new Set(M.map((m,i)=>i)),lo:0,hi:100,fac:{fields:'',occs:'',skill:'',grp:''},pick:null};
const cmin=Math.log(Math.min(...M.map(m=>m.cost))),cmax=Math.log(Math.max(...M.map(m=>m.cost)));
const costAt=p=>Math.exp(cmin+(cmax-cmin)*p/100);
const fmt$=c=>c<1?'$'+c.toFixed(2):'$'+c.toFixed(c<10?1:0);
const RAMPS={1:[[0,[247,247,243]],[1,[18,64,128]]],2:[[0,[250,247,235]],[.45,[96,184,176]],[1,[22,48,112]]],4:[[0,[196,78,58]],[.35,[238,168,98]],[.55,[246,240,206]],[.75,[104,186,176]],[1,[22,48,112]]],3:[[0,[252,244,222]],[.35,[240,184,104]],[.65,[80,150,196]],[1,[28,36,104]]]};
const RP=RAMPS[4];
const col=v=>{v=Math.max(0,Math.min(1,v));let k=1;while(k<RP.length-1&&v>RP[k][0])k++;const [x0,a]=RP[k-1],[x1,b]=RP[k],t=(v-x0)/(x1-x0);return `rgb(${a.map((x,n)=>Math.round(x+(b[n]-x)*t)).join(',')})`};
const lum=v=>{const m=col(v).match(/\d+/g).map(Number);return .299*m[0]+.587*m[1]+.114*m[2]};
root.innerHTML=`
<div class="bar"><span class="lbl">Browse by</span><div class="lens"></div>
<input type="search" placeholder="Search tasks (e.g. crypto, SQL, claims)" class="q" style="flex:1 1 200px;max-width:340px">
<span class="lbl">Rows</span><select class="mode"><option value="tree">grouped (drill down)</option><option value="flat">every task under this node</option></select>
<span class="lbl">Sort</span><select class="sort"><option value="easy">easiest first</option><option value="hard">hardest first</option><option value="az">A–Z</option><option value="cheap">cheapest to clear</option></select></div>
<div class="panel"><div class="lbl" style="margin-bottom:5px">Which models</div><div class="rg pre"></div><details class="cust"><summary>Pick individual models <span class="cnt"></span></summary><div class="rg pre2" style="margin:6px 0"></div><div class="chips mch"></div></details>
<div class="row2">
<div class="rg"><span class="lbl">Price per full run</span><input type="range" min="0" max="100" value="0" class="lo"><input type="range" min="0" max="100" value="100" class="hi"><b class="prc"></b></div>
<div class="rg"><span class="lbl">"Can do it" means</span><input type="range" min="50" max="95" step="5" value="80" class="thr"><b class="thv"></b><span class="lbl">pass rate</span></div>
<div class="rg"><span class="lbl">Show only</span><select class="rowf"><option value="all">all rows</option><option value="can">rows the chosen models can do</option><option value="gap">rows where model choice matters</option><option value="none">rows no chosen model can do yet</option></select></div>
</div>
<div class="row2 fac"></div></div>
<div class="crumb"></div>
<div class="main"><div class="hm"></div><div class="legend"></div><div class="side"><div class="det"></div></div></div>
<div class="tip" style="display:none"></div>`;
const $=s=>root.querySelector(s);
// lens buttons
const lensEl=$('.lens');LENS.forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{S.lens=k;S.path=[];S.pick=null;draw()};lensEl.appendChild(b)});
// facets: top-level + second-level options per lens
const facEl=$('.fac');
LENS.forEach(([k,n])=>{
  const set=new Map();L.forEach(l=>l[k].forEach(p=>{const a=p.split(' › ');set.set(a[0],1);if(a[1])set.set(a[0]+' › '+a[1],1)}));
  const sel=document.createElement('select');sel.innerHTML=`<option value="">any</option>`+[...set.keys()].sort().map(x=>`<option>${x}</option>`).join('');
  sel.onchange=()=>{S.fac[k]=sel.value;S.path=[];draw()};
  const w=document.createElement('div');w.className='rg';w.innerHTML=`<span class="lbl">and ${n.toLowerCase()} is</span>`;w.appendChild(sel);facEl.appendChild(w);
});
// model chips
const mch=$('.mch');
M.forEach((m,i)=>{const c=document.createElement('span');c.className='chip on';c.dataset.i=i;c.title=m.lab+' · '+(m.tags||[]).join(', ');c.innerHTML=`${m.name} <small>${m.lab} · score ${m.idx} · ${fmt$(m.cost)}</small>`;c.onclick=()=>{S.sel.has(i)?S.sel.delete(i):S.sel.add(i);draw()};mch.appendChild(c)});
const PRE=[['Top 20',m=>m.tags.includes('top20')],['Pareto line',m=>m.tags.includes('pareto')],['Lab flagships',m=>m.tags.includes('lab')],['All 40',()=>true],['Open weights',m=>m.open],['Clear',()=>false]];
const pset=f=>new Set(M.map((m,i)=>f(m)?i:-1).filter(i=>i>=0));const PB=[];PRE.forEach(([n,f],k)=>{const b=document.createElement('button');b.textContent=n;b.className='pb';b.onclick=()=>{S.sel=pset(f);draw()};(k<4?$('.pre'):$('.pre2')).appendChild(b);PB.push([b,f])});S.sel=pset(PRE[0][1]);
const act=()=>[...S.sel].filter(i=>{const c=M[i].cost;return c>=costAt(S.lo)*.999&&c<=costAt(S.hi)*1.001}).sort((a,b)=>M[a].idx-M[b].idx);
$('.lo').oninput=e=>{S.lo=Math.min(+e.target.value,S.hi);e.target.value=S.lo;draw()};
$('.hi').oninput=e=>{S.hi=Math.max(+e.target.value,S.lo);e.target.value=S.hi;draw()};
$('.thr').oninput=e=>{S.thr=e.target.value/100;draw()};
$('.q').oninput=e=>{S.q=e.target.value.trim().toLowerCase();S.path=[];draw()};
$('.mode').onchange=e=>{S.flat=e.target.value==='flat';draw()};
$('.sort').onchange=e=>{S.sort=e.target.value;draw()};
$('.rowf').onchange=e=>{S.rowf=e.target.value;draw()};
const tip=$('.tip');
const showTip=(e,h)=>{tip.innerHTML=h;tip.style.display='block';const w=tip.offsetWidth,hh=tip.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+w>innerWidth-6)x=e.clientX-w-10;if(y+hh>innerHeight-6)y=e.clientY-hh-10;tip.style.left=Math.max(4,x)+'px';tip.style.top=Math.max(4,y)+'px'};
const hideTip=()=>tip.style.display='none';
// node stats
const mean=(a)=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const val=(leaf,i)=>leaf.v[i];
function nodeVals(leaves,cols){return cols.map(i=>{const xs=leaves.map(l=>l.v[i]).filter(v=>v!=null);return xs.length?mean(xs):null})}
function cheapest(vals,cols){let best=null;cols.forEach((i,j)=>{const v=vals[j];if(v!=null&&v>=S.thr-1e-9&&(best==null||M[i].cost<M[best].cost))best=i});return best}
// build tree from filtered leaves
function paths(l){return S.lens==='fields'||S.lens==='occs'?l[S.lens]:l[S.lens]}
function build(leaves){
  const root={name:'All',kids:new Map(),leaves:[],all:[]};
  leaves.forEach(l=>{paths(l).forEach(p=>{let n=root;n.all.push(l);p.split(' › ').forEach(seg=>{if(!n.kids.has(seg))n.kids.set(seg,{name:seg,kids:new Map(),leaves:[],all:[]});n=n.kids.get(seg);n.all.push(l)});n.leaves.push(l)})});
  return root}
function filtered(cols){
  let out=L.filter(l=>{
    for(const [k] of LENS){const f=S.fac[k];if(f&&!l[k].some(p=>p===f||p.startsWith(f+' › ')))return false}
    if(S.q&&!(l.name+' '+l.fields.join(' ')+' '+l.occs.join(' ')+' '+l.skill[0]+' '+(l.tags||[]).join(' ')).toLowerCase().includes(S.q))return false;
    return true});
  if(S.rowf!=='all'&&cols.length){out=out.filter(l=>{const v=cols.map(i=>l.v[i]).filter(x=>x!=null);if(!v.length)return false;const ok=v.filter(x=>x>=S.thr).length;
    return S.rowf==='can'?ok>0:S.rowf==='none'?ok===0:(ok>0&&ok<v.length)})}
  return out}
let curRows=[];
function draw(){
  const cols=act();PB.forEach(([b,f])=>{const p=pset(f);b.classList.toggle('on',p.size===S.sel.size&&[...p].every(i=>S.sel.has(i)))});$('.cnt').textContent='('+S.sel.size+' of '+K+' shown)';
  const thv=Math.round(S.thr*100);$('.thv').textContent=thv+'%';
  $('.prc').textContent=fmt$(costAt(S.lo))+' – '+fmt$(costAt(S.hi));
  lensEl.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.lens));
  mch.querySelectorAll('.chip').forEach(c=>{const i=+c.dataset.i,inr=cols.includes(i)||(!S.sel.has(i)&&M[i].cost>=costAt(S.lo)*.999&&M[i].cost<=costAt(S.hi)*1.001);const out=!(M[i].cost>=costAt(S.lo)*.999&&M[i].cost<=costAt(S.hi)*1.001);c.className='chip '+(out?'out':S.sel.has(i)?'on':'off')});
  const leaves=filtered(cols);
  const tree=build(leaves);
  // walk to current path
  let node=tree,valid=[];
  for(const seg of S.path){if(node.kids.has(seg)){node=node.kids.get(seg);valid.push(seg)}else break}
  S.path=valid;
  // crumbs
  const cr=$('.crumb');cr.innerHTML='';
  const mk=(t,fn,cur)=>{const e=document.createElement(cur?'b':'a');e.textContent=t;if(fn)e.onclick=fn;cr.appendChild(e)};
  const sep=()=>{const s=document.createElement('span');s.textContent='›';s.style.color='#aaa';cr.appendChild(s)};
  if(S.path.length)mk('↑ zoom out',()=>{S.path.pop();S.pick=null;draw()}),sep();
  mk('All '+LENS.find(x=>x[0]===S.lens)[1].toLowerCase(),S.path.length?()=>{S.path=[];S.pick=null;draw()}:null,!S.path.length);
  S.path.forEach((p,i)=>{sep();mk(p,i<S.path.length-1?()=>{S.path=S.path.slice(0,i+1);S.pick=null;draw()}:null,i===S.path.length-1)});
  
  // rows
  let rows=[];
  if(S.flat){const seen=new Set();node.all.forEach(l=>{if(!seen.has(l)){seen.add(l);rows.push({leaf:l,vals:l.v,leaves:[l]})}});}
  else{
    node.kids.forEach(k=>{const lv=[...new Set(k.all)];rows.push({node:k,leaves:lv,n:lv.length,single:k.kids.size===0&&k.leaves.length===1?k.leaves[0]:null})});
    // leaves attached directly to this node
    node.leaves.forEach(l=>{if(!rows.some(r=>r.single===l))rows.push({leaf:l,leaves:[l]})});
    rows=rows.filter(r=>r.leaf||r.node);
  }
  rows.forEach(r=>{r.vals=r.leaf?cols.map(i=>r.leaf.v[i]):nodeVals(r.leaves,cols);if(r.single){r.leaf=r.single}
    r.m=mean(r.vals.filter(v=>v!=null));r.ch=cheapest(r.vals,cols);r.cost=r.ch==null?1e9:M[r.ch].cost});
  rows.sort((a,b)=>S.sort==='az'?(a.node?.name||a.leaf.name).localeCompare(b.node?.name||b.leaf.name):S.sort==='hard'?(a.m||0)-(b.m||0):S.sort==='cheap'?a.cost-b.cost||(b.m||0)-(a.m||0):(b.m||0)-(a.m||0)||0);
  if(S.sort==='easy')rows.sort((a,b)=>(b.m||0)-(a.m||0));
  curRows=rows;
  // heatmap
  const hm=$('.hm');
  if(!cols.length){hm.innerHTML='<div class="empty">No models in the current price range. Widen the range or turn models back on.</div>';}
  else if(!rows.length){hm.innerHTML='<div class="empty">Nothing matches these filters.</div>';}
  else{
    const nmw=innerWidth<600?118:120,cw=innerWidth<600?26:27;const gt=`${innerWidth<600?'118px':'minmax(120px,175px)'} repeat(${cols.length},minmax(${cw}px,1fr)) 104px`;const mw=`min-width:${nmw+cols.length*(cw+2)+104}px;`;
    let h=`<div class="gr hd" style="${mw}grid-template-columns:${gt}"><div class="nm" style="cursor:default;background:#fff"><span class="lbl">chance to pass</span></div>`;
    cols.forEach(i=>{const m=M[i];h+=`<div class="mh" title="${m.name}, index ${m.idx}, ${fmt$(m.cost)} per run"><b>${m.name.replace(/GPT-6(\.\d)? /,'').replace('Claude ','').replace('(Medium)','(Med)').replace('(Xhigh)','(XH)').replace(' (','<br>(').replace('Tencent ','')}</b><span>${m.idx}</span><span>${fmt$(m.cost)}</span></div>`});
    h+=`<div class="mh"><b>Cheapest to hit ${thv}%</b></div>`;
    h+=`<div></div>`;cols.forEach(i=>{const t=TIERS.find(t=>M[i].idx>=t[1]&&M[i].idx<t[2]);h+=`<div class="tier" style="background:${t[3]}" title="${t[0]}">${t[0].split(' ')[0]}</div>`});h+=`<div></div></div>`;
    rows.forEach((r,ri)=>{
      const leaf=r.leaf,isNode=!!r.node&&!r.single;
      const nm=leaf&&!isNode?leaf.name:r.node.name;
      const kind=isNode?`<span class="go">›</span>`:'';
      const pp=S.flat&&leaf?`<span class="pp">${(paths(leaf)[0]||'').split(' › ').slice(-2,-1)[0]||''}</span>`:'';
      h+=`<div class="gr r${S.pick===leaf&&leaf&&!isNode?' sel':''}" data-r="${ri}" style="${mw}grid-template-columns:${gt}"><div class="nm" title="${nm}"><span class="t">${nm}</span>${pp}${kind}</div>`;
      cols.forEach((i,j)=>{const v=r.vals[j];
        if(v==null){h+=`<div class="c na">–</div>`;return}
        const cls=['c'];if(v>=S.thr-1e-9)cls.push('ok');
        if(!isNode&&leaf){if(leaf.kind==='proxy')cls.push('px');if(leaf.clamp&&leaf.clamp[i])cls.push('cl')}
        else if(r.leaves.every(l=>l.kind==='proxy'))cls.push('px');
        h+=`<div class="${cls.join(' ')}" style="background:${col(v)};${lum(v)>150?"color:#27344d":""}" data-j="${j}">${cols.length<=12||innerWidth>700?Math.round(v*100):''}</div>`});
      h+=r.ch==null?`<div class="cheap none">none yet</div>`:`<div class="cheap">${M[r.ch].name.replace(/GPT-6(\.\d)? /,'').replace('Claude ','').replace('Tencent ','')}<br><small>${fmt$(M[r.ch].cost)} · score ${M[r.ch].idx}</small></div>`;
      h+=`</div>`});
    hm.innerHTML=h;
    hm.querySelectorAll('.r').forEach(el=>{const r=rows[+el.dataset.r];
      el.querySelector('.nm').onclick=()=>{if(r.node&&!r.single){S.path=[...S.path,r.node.name];S.pick=null;S.flat=false;$('.mode').value='tree';draw();hm.scrollTop=0}else{S.pick=r.leaf;draw();}};
      el.onmouseenter=()=>{hover=r;drawCurve(cols,node,rows)};el.onmouseleave=()=>{hover=null;drawCurve(cols,node,rows)};
      el.querySelectorAll('.c').forEach(c=>{c.onmousemove=e=>{const j=+c.dataset.j;if(isNaN(j))return;const v=r.vals[j];showTip(e,`<b>${(r.node&&!r.single?r.node.name:r.leaf.name)}</b><br>${M[cols[j]].name}: <b>${v==null?'n/a':Math.round(v*100)+'%'}</b>${r.leaf&&r.leaf.clamp&&r.leaf.clamp[cols[j]]?'<div class="m">beyond the best model measured on this benchmark: extrapolated flat</div>':''}${r.leaf&&r.leaf.kind==='proxy'?'<div class="m">proxy estimate (see method)</div>':''}${r.leaf&&r.leaf.kind==='agg'?'<div class="m">measured aggregate score</div>':''}${r.leaf&&r.leaf.kind==='task'?'<div class="m">interpolated from models run on this benchmark</div>':''}`)};c.onmouseleave=hideTip});
    });
  }
  drawCurve(cols,node,rows);drawDet();drawLegend();
}
let hover=null;
function drawCurve(cols,node,rows){
  const svg=$('.curve');if(!svg)return;const W=330,H=270,ml=34,mr=10,mt=22,mb=44;
  if(!cols.length){svg.innerHTML='';return}
  const ix=cols.map(i=>M[i].idx),imin=Math.min(...ix)-1,imax=Math.max(...ix)+1;const xs=i=>ml+(M[i].idx-imin)/(imax-imin)*(W-ml-mr),ys=v=>mt+(1-v)*(H-mt-mb);
  let s=`<text x="${ml}" y="13" style="font-weight:600;fill:#222">What each score buys</text>`;
  [0,.25,.5,.75,1].forEach(v=>{s+=`<line x1="${ml}" x2="${W-mr}" y1="${ys(v)}" y2="${ys(v)}" stroke="#eee"/><text x="${ml-4}" y="${ys(v)+3}" text-anchor="end">${v*100}%</text>`});
  for(let c=Math.ceil(imin/10)*10;c<=imax;c+=10){const x=ml+(c-imin)/(imax-imin)*(W-ml-mr);s+=`<line x1="${x}" x2="${x}" y1="${mt}" y2="${H-mb}" stroke="#f3f3f0"/><text x="${x}" y="${H-mb+12}" text-anchor="middle">${c}</text>`}
  s+=`<text x="${(ml+W-mr)/2}" y="${H-mb+26}" text-anchor="middle">model's benchmark score</text>`;
  s+=`<line x1="${ml}" x2="${W-mr}" y1="${ys(S.thr)}" y2="${ys(S.thr)}" stroke="#e87ba4" stroke-dasharray="4 3"/><text x="${W-mr}" y="${ys(S.thr)-3}" text-anchor="end" style="fill:#c4457a">${Math.round(S.thr*100)}% = can do it</text>`;
  const ord=cols.map((i,j)=>j).sort((a,b)=>M[cols[a]].idx-M[cols[b]].idx);const pav=(xy)=>{const b=[];xy.forEach(([x,y])=>{b.push({x:[x],y:y,n:1});while(b.length>1&&b[b.length-2].y>b[b.length-1].y){const q=b.pop(),r=b.pop();b.push({x:r.x.concat(q.x),y:(r.y*r.n+q.y*q.n)/(r.n+q.n),n:r.n+q.n})}});const o=[];b.forEach(g=>g.x.forEach(x=>o.push([x,g.y])));return o};const line=(vals,stroke,w,op)=>{const raw=[];ord.forEach(j=>{if(vals[j]!=null)raw.push([xs(cols[j]),vals[j]])});const pts=pav(raw).map(([x,y])=>`${x.toFixed(1)},${ys(y).toFixed(1)}`);return pts.length?`<polyline points="${pts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linejoin="round"/>`:''};
  rows.slice(0,80).forEach(r=>{if(r!==hover)s+=line(r.vals,'#9aa7b8',1,.28)});
  const all=nodeVals([...new Set(node.all)],cols);
  s+=line(all,'#2a78d6',2.6,1);
  if(hover)s+=line(hover.vals,'#eb6834',2.6,1);
  cols.forEach((i,j)=>{if(all[j]!=null)s+=`<circle cx="${xs(i)}" cy="${ys(all[j])}" r="2.6" fill="#2a78d6"/>`;if(hover&&hover.vals[j]!=null)s+=`<circle cx="${xs(i)}" cy="${ys(hover.vals[j])}" r="3" fill="#eb6834"/>`});
  s+=`<text x="${ml+4}" y="${mt+10}" style="fill:#2a78d6;font-weight:600">blue: trend of everything shown (dots: each model)</text>`;
  s+=`<text x="${ml+4}" y="${mt+22}" style="fill:#eb6834;font-weight:600">${hover?'orange: '+(hover.node&&!hover.single?hover.node.name:hover.leaf.name).slice(0,34):''}</text>`;
  svg.innerHTML=s;
}
function drawDet(){
  const d=$('.det'),l=S.pick;
  if(!l){d.innerHTML='';return}
  const chips=(arr,k)=>arr.map(p=>`<span class="chip" data-k="${k}" data-p="${p}">${p}</span>`).join(' ');
  d.innerHTML=`<h4>${l.name}</h4><p><b>${SRC[l.src]}</b> · ${l.kind==='task'?'single task, interpolated across models':l.kind==='agg'?'measured aggregate (no per-task data published)':'group of similar GitHub issues, proxy estimate'}${l.hrs?' · about '+l.hrs+' expert hours':''}</p>
  <p>Field: ${chips(l.fields,'fields')}</p><p>Occupation: ${chips(l.occs,'occs')}</p><p>Skill: ${chips(l.skill,'skill')}</p>${l.tags&&l.tags.length?`<p style="color:#6b7280">${l.tags.join(' · ')}</p>`:''}${l.ease?`<p style="color:#6b7280">relative ease within the issue benchmarks: ${l.ease} (1.0 = average)</p>`:''}`;
  d.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{S.lens=c.dataset.k;S.path=c.dataset.p.split(' › ');S.flat=false;$('.mode').value='tree';draw()});
}
function drawLegend(){
  $('.legend').innerHTML=`<span><i style="background:linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(col).join(',')})"></i>0% → 100% pass</span><span><i style="background:#fff;box-shadow:inset 0 0 0 2px #1f2328"></i>black frame = clears your "can do it" line</span><span><i style="background:#5b7fb0;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.4) 0 2px,transparent 2px 5px)"></i>hatched = proxy estimate</span><span><i style="background:#5b7fb0;border:1.5px dotted #000"></i>dotted = beyond the best model measured, held flat</span>`}
draw();
}
})();
