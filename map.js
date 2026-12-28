'use strict';
// Table map tab. The layout comes from the "floor" table; who has arrived comes from the seated marks.
window.TableMap=({$,el,text,S,busy,mark,label,pax,q,open,can})=>{
 const box=$('map'),dlg=$('spot'),nums=s=>(String(s||'').match(/\d+/g)||[]).map(Number);
 const WORD={wait:'To come',part:'Partly here',in:'Occupied',off:'Not on guest list',free:'No villa'};
 let built=null,tiles=[],cur=null;
 const build=()=>{
  built=S.map;tiles=[];$('rows').replaceChildren();const rows={};
  for(const t of S.map?.tables||[]){
   if(!rows[t.r]){const d=el('div',$('rows'),'line');const h=el('div',d,'rowno');el('small',h).textContent='Row';h.append(t.r);rows[t.r]=el('div',d,'seats')}
   const b=el('button',rows[t.r],'spot');b.type='button';b.style.setProperty('--w',Math.min(3,Math.max(1,t.v.length>1?t.v.length*.72:t.p>3?1.4:1)));
   const o={t,b,no:el('span',b),who:el('strong',b),pax:el('span',b)};b.addEventListener('click',()=>{cur=o;detail();dlg.showModal()});tiles.push(o);
  }
 };
 const work=()=>{
  const at={};for(const k in S.villas){const n=S.villas[k].name;at[String(n).toLowerCase()]=k;for(const x of nums(n))at[x]=k}
  for(const o of tiles){
   const{t}=o,ids=nums(t.t),here=v=>nums(v.table).some(x=>ids.includes(x)),list=[];let p=t.p;
   // a sample map stands alone; on the real one a villa moved in the list moves here too
   for(const n of t.v){const k=at[n.toLowerCase()],v=S.villas[k];if(!S.map.sample&&v?.table&&!here(v)){p-=pax(v);continue}list.push({n,k})}
   if(!S.map.sample)for(const k in S.villas)if(here(S.villas[k])&&!list.some(x=>x.k==k)){list.push({n:S.villas[k].name,k});p+=pax(S.villas[k])}
   const inn=list.filter(x=>S.seated[x.k]?.seated).length;
   o.list=list;o.p=list.length?Math.max(0,p):0;
   o.st=!list.length?'free':inn==list.length?'in':inn?'part':list.some(x=>x.k)?'wait':'off';
  }
 };
 const detail=()=>{
  const o=cur;$('spotT').textContent='Table '+o.t.t;$('spotP').textContent=WORD[o.st]+(o.p?' · '+o.p+' pax':'');const L=$('spotL');L.replaceChildren();
  for(const x of o.list){
   const d=el('div',L),v=S.villas[x.k],on=S.seated[x.k]?.seated,i=el('div',d);el('b',i).textContent=label(String(x.n));
   el('small',i).textContent=v?(v.guests||[]).map(p=>p.name).join(', '):'Not on the guest list';
   if(v&&can()){const b=el('button',d,on?'plain':'fill');b.type='button';b.textContent=on?'Undo seated':'Mark seated';b.disabled=!!busy['seated/'+x.k];
    b.addEventListener('click',async()=>{$('spotE').textContent='';try{await mark(x.k,!on)}catch{$('spotE').textContent='That did not save. Check your connection and tap again.'}})}
   else if(on)el('span',d).textContent='Seated';
  }
 };
 dlg.addEventListener('close',()=>{cur=null;$('spotE').textContent=''});
 return()=>{
  const on=open();box.hidden=!on;$('tabs').hidden=$('list').hidden=on;if(!on)return;
  $('msg').hidden=true;if(built!==S.map)build();
  text($('mapN'),!S.map?'No table map yet.':S.map.sample?'Sample map: '+S.map.title+'. The gala tables are not set yet.':'');
  $('key').hidden=!S.map;if(!S.map)return;
  work();const t=q.value.trim().toLowerCase(),c={wait:0,part:0,in:0,off:0,free:0};
  for(const o of tiles){
   const v=o.list.map(x=>x.n).join(' · ');c[o.st]++;o.no.textContent='T-'+o.t.t.padStart(2,'0');o.who.textContent=v||'Free';o.pax.textContent=o.p?o.p+' pax':'';
   const hit=t&&(/^\d+$/.test(t)?o.list.some(x=>nums(x.n).some(n=>String(n).startsWith(t)))||nums(o.t.t).includes(+t):o.list.some(x=>[x.n,...(S.villas[x.k]?.guests||[]).map(p=>p.name)].some(s=>(' '+s.toLowerCase()).includes(' '+t))));
   o.b.className='spot '+o.st+(t?hit?' hit':' dim':'');o.b.setAttribute('aria-label',`Table ${o.t.t}, ${v||'no villa'}, ${o.p} pax, ${WORD[o.st]}`);
  }
  $('key').querySelectorAll('[data-s]').forEach(e=>{const s=e.dataset.s;e.hidden=!c[s]&&s!='in'&&s!='wait';e.lastChild.textContent=WORD[s]+' '+c[s]});
  if(dlg.open&&cur)detail();
 };
};
