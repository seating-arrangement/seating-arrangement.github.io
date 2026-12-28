'use strict';{
const $=i=>document.getElementById(i),q=$('q'),list=$('list');
const S={villas:{},seated:{}},busy={},cards={};
let view='todo',by='villa',editing=false,cur=null,db=null,me=null,chan=null,ready=false,saving=false;
$('fw').innerHTML=[...Array(20)].map((_,i)=>{const r=i%2?92:68;return `<path d="M0 ${-24}V${-r}" transform="rotate(${i*18})" stroke="${i%2?'#ff9a3d':'#bcd4ff'}" stroke-width="${i%2?4:3}" stroke-dasharray="${i%2?'30 9 1 9':'22 8 1 8'}"/>`}).join('');
const VIP={1:'Repeater',2:'Honeymooners',3:'Media, influencer or FAM trip',4:'Longstayer',5:'',6:'Anniversary'},NTH={2:'2nd',3:'3rd'};
const key=n=>'v'+n.toLowerCase().replace(/[^a-z0-9]/g,c=>'-'+c.charCodeAt(0).toString(16));
const tidy=s=>String(s??'').trim().replace(/\s+/g,' ');
const villa=s=>{const n=tidy(s).replace(/^(villa|room)\s+(?=\d)/i,'');return /^\d+([\s,/&]+\d+)+$/.test(n)?n.match(/\d+/g).join(' / '):n};
const label=n=>/^\d/.test(n)?'Villa '+n:n;
const el=(t,p,c)=>{const e=p.appendChild(document.createElement(t));if(c)e.className=c;return e};
const text=(e,s)=>{s=s||'';if(e.textContent!==s)e.textContent=s;e.hidden=!s};
const warn=m=>text($('save'),m);
const day=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'';
const pax=v=>+v.pax||(v.guests||[]).length;
const card=k=>{
 if(cards[k])return cards[k];
 const e=document.createElement('article'),h=el('div',e,'h');
 const o=cards[k]={e,name:el('span',h),table:el('b',h),vip:el('em',e),g:el('div',e,'g'),about:el('small',e),note:el('small',e),b:el('button',e,'fill')};
 o.b.type='button';o.b.dataset.k=k;return o;
};
const faces=(o,g)=>{
 const s=JSON.stringify(g||[]);if(o.src===s)return;o.src=s;o.g.replaceChildren();
 for(const p of g||[]){const f=el('figure',o.g);if(/^data:image\/(jpeg|png);base64,/.test(p.photo||'')){f.className='p';Object.assign(el('img',f),{src:p.photo,alt:'',loading:'lazy'})}el('figcaption',f).textContent=p.name}
 o.g.hidden=!(g||[]).length;
};
const hit=(v,t)=>{
 const has=s=>(' '+String(s||'').toLowerCase().replace(/[,;/]/g,' ')).includes(' '+t);
 if(by=='villa')return has(v.name);
 if(by=='table')return String(v.table||'').toLowerCase().split(/[\s,;/&]+/).includes(t);
 return[v.name,v.note,...(v.guests||[]).map(p=>p.name)].some(has);
};
const draw=()=>{
 const t=q.value.trim().toLowerCase();let n=0,done=0;
 const rows=Object.entries(S.villas).sort(([,a],[,b])=>/^\d/.test(b.name)-/^\d/.test(a.name)||String(a.name).localeCompare(String(b.name),undefined,{numeric:true}));
 for(const k in cards)if(!S.villas[k]){cards[k].e.remove();delete cards[k]}
 rows.forEach(([k,v],i)=>{
  const o=card(k),s=S.seated[k],on=!!s?.seated,p=pax(v);if(on)done++;
  const show=t?hit(v,t):editing||view=='all'||(view=='done')==on;if(show)n++;
  o.e.hidden=!show;o.e.className=on&&!editing?'on':'';
  o.name.textContent=label(String(v.name));o.table.textContent=v.table||'No table yet';o.table.className=v.table?'':'no';
  text(o.vip,[v.vip?'VIP '+v.vip+(VIP[v.vip]?', '+VIP[v.vip]:''):'',v.repeat?(NTH[v.repeat]||v.repeat+'th')+' stay':''].filter(Boolean).join(', '));
  faces(o,v.guests);
  text(o.about,v.coach?'Coach '+v.coach:'');
  text(o.note,v.note);
  o.b.disabled=!ready;o.b.hidden=me?.role=='view';
  o.b.textContent=editing?'Edit':on?'✓ '+(s.at?new Date(s.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'Seated')+' · Undo':'Mark seated';
  o.b.setAttribute('aria-label',(editing?'Edit ':on?'Undo seated for ':'Mark seated: ')+label(String(v.name)));
  if(list.children[i]!==o.e)list.insertBefore(o.e,list.children[i]||null);
 });
 const N=rows.length,need=rows.filter(([,v])=>!v.table).length;
 const sum=(i,w,a)=>{$(i).textContent=`${w}\n${a} ${a==1?'villa':'villas'}`};
 sum('todo','To come',N-done);sum('done','Seated',done);sum('all','All',N);
 for(const i of['todo','done','all'])$(i).setAttribute('aria-pressed',!t&&(editing?i=='all':i==view));
 document.querySelectorAll('[data-by]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.by==by));
 $('edit').textContent=editing?'Finish editing':'Edit list';$('edit').setAttribute('aria-pressed',editing);
 $('tools').hidden=me?.role!='admin'||!editing&&!(ready&&!N);for(const b of $('tools').children)b.disabled=!ready;
 text($('msg'),!ready?'':!N?me?.role=='admin'?'No villas yet. Add them one by one, or paste the whole list.':'No villas yet.':t?(n?'':'Nothing found. Check with F&B.'):need?`${need} of ${N} villas have no table yet.`+(editing?' Paste the seating sheet to fill them all at once.':(me?.role=='admin'?' Tap Edit list to add them.':'')):view=='todo'&&!n?'Everyone is seated.':view=='done'&&!n?'No one is marked as seated yet.':`${done} of ${N} villas seated.`);
 list.className=t&&n<3?'one':'';drawMap();
};
const FIELDS=['name','note','pax','guests','arr','dep','vip','repeat','coach','agent'];
const toRow=(k,v)=>{const r={key:k,table_no:v.table||''};for(const f of FIELDS)r[f]=v[f]||(f=='guests'?[]:f=='note'?'':null);return r};
const fromRow=r=>{const v={table:r.table_no};for(const f of FIELDS)if(r[f]!=null)v[f]=r[f];return v};
const ok=({data,error})=>{if(error)throw error;return data};
// rules can block a change without an error, so check that a row came back
const some=r=>{if(!ok(r)?.length)throw Error('nothing changed');return r.data};
const local=(c,k,x)=>{if(x)S[c][k]=x;else delete S[c][k]};
const mark=async(k,on)=>{
 const old=S.seated[k];busy['seated/'+k]=1;local('seated',k,{seated:on,at:Date.now()});draw();
 try{const[r]=some(await db.from('seated').upsert({key:k,seated:on}).select());local('seated',k,r)}
 catch(e){local('seated',k,old);throw e}finally{delete busy['seated/'+k];draw()}
};
const drawMap=window.TableMap&&$('map')?TableMap({$,el,text,S,busy,mark,label,pax,q,open:()=>by=='map',can:()=>ready&&me?.role!='view'}):()=>{};
const saveAll=async rows=>{for(let i=0;i<rows.length;i+=25){const part=rows.slice(i,i+25);some(await db.from('villas').upsert(part.map(([k,v])=>toRow(k,v))).select('key'));for(const[k,v]of part)local('villas',k,v);draw()}};
list.addEventListener('click',async e=>{
 const k=e.target.dataset?.k;if(!k||!ready)return;
 if(editing&&me?.role=='admin')return openOne(k);
 if(busy['seated/'+k])return;
 try{await mark(k,!S.seated[k]?.seated);warn('')}
 catch{warn('That tick did not save. Check your connection and tap again.')}
});
const openOne=(k,f)=>{
 cur=k||null;const v=f||S.villas[k]||{};
 $('oneT').textContent=k?'Edit villa':'Add villa';
 $('fName').value=v.name||'';$('fTable').value=v.table||'';$('fNote').value=v.note||'';$('fGuests').value=typeof v.guests=='string'?v.guests:(v.guests||[]).map(p=>p.name).join('\n');
 $('oneE').textContent='';$('delRow').hidden=!k;$('del').textContent='Remove from list';
 if(!$('one').open)$('one').showModal();
};
$('add').addEventListener('click',()=>openOne());
$('oneF').addEventListener('submit',async e=>{
 e.preventDefault();if(saving)return;
 const was=cur,o=S.villas[was]||{},left=[...(o.guests||[])],names=$('fGuests').value.split('\n').map(tidy).filter(Boolean);
 const guests=names.map(name=>{const i=left.findIndex(p=>p.name==name);return i<0?{name}:{...left.splice(i,1)[0]}});
 const v={...o,name:villa($('fName').value),table:tidy($('fTable').value),note:$('fNote').value.trim(),guests},k=key(v.name);
 if(guests.length!=(o.guests||[]).length)delete v.pax;
 if(!v.name){$('oneE').textContent='Enter the villa.';return}
 if(k!==was&&S.villas[k]){$('oneE').textContent=label(v.name)+' is already on the list'+(S.villas[k].table?', at table '+S.villas[k].table:'')+'.';return}
 saving=true;
 try{
  if(was&&was!==k){some(await db.from('villas').update(toRow(k,v)).eq('key',was).select('key'));local('seated',k,S.seated[was]);local('seated',was,null);local('villas',was,null);local('villas',k,v)}
  else await saveAll([[k,v]]);
  draw();
  $('one').close();
 }catch{$('oneE').textContent='That did not save. Check your connection and try again.'}
 saving=false;
});
$('del').addEventListener('click',async()=>{
 if(saving)return;
 if($('del').textContent!='Tap again to remove'){$('del').textContent='Tap again to remove';return}
 saving=true;const k=cur;
 try{some(await db.from('villas').delete().eq('key',k).select('key'));local('villas',k,null);local('seated',k,null);draw();$('one').close()}
 catch{$('oneE').textContent='That did not save. Check your connection and try again.'}
 saving=false;
});
// Excel puts quotes round a cell that holds a line break
const cells=s=>{const out=[[]];let c='',on=false;for(let i=0;i<s.length;i++){const h=s[i];if(on){if(h=='"'){if(s[i+1]=='"'){c+='"';i++}else on=false}else c+=h}else if(h=='"'&&!c)on=true;else if(h=='\t'){out.at(-1).push(c);c=''}else if(h=='\n'){out.at(-1).push(c);c='';out.push([])}else if(h!='\r')c+=h}out.at(-1).push(c);return out};
const parse=s=>{
 const m=new Map(),twice=new Set(),bad=[],shared=[];let H=null,last='';
 for(let r of cells(s)){
  if(!r.some(c=>c.trim())){last='';continue}
  const t=r.map(tidy),find=x=>t.findIndex(c=>x.test(c)),a=find(/^(villa|room)\b(?!\s*\d)/i),b=find(/^table(\s*(no|number|#).*)?$/i);
  if(a>=0&&b>=0){H={v:a,t:b,n:find(/name|guest/i),r:find(/remark|note/i),a:find(/^adults?$/i),k:find(/^(kids?|child|children)$/i)};last='';continue}
  let v;
  if(H){
   v={name:villa(t[H.v]),table:t[H.t]||'',names:t[H.n]?r[H.n].split('\n').map(tidy).filter(Boolean):[],note:t[H.r]||'',pax:(+t[H.a]||0)+(+t[H.k]||0)};
   if(!v.name){if(t[H.n]&&!/^total$/i.test(t[H.n]))bad.push(t[H.n]);continue}
   if(!v.table&&last){v.table=last;shared.push(v.name+' at '+last)}
   last=v.table;
  }else{
   if(r.length<2)t.splice(0,1,...(t[0].replace(/^(villa|room)\s+(?=\d)/i,'').match(/^(\S+?)[,;:]?\s+(\S+)\s*(.*)$/)?.slice(1)||[t[0]]));
   v={name:villa(t[0]),table:t[1]||'',names:t.slice(2).filter(Boolean),note:'',pax:0};
   if(!v.name){bad.push(t.join(' '));continue}
  }
  const k=key(v.name);if(m.has(k))twice.add(v.name);m.set(k,v);
 }
 return{m,twice,bad,shared};
};
const found=()=>{
 const{m,twice,bad,shared}=parse($('fList').value),no=[...m.values()].filter(v=>!v.table).map(v=>v.name);
 $('found').textContent=$('fList').value.trim()?m.size+(m.size==1?' villa':' villas')+' found.':'';
 $('manyE').textContent=[shared.length?'Table cell empty, so the table from the row above is used. Please check: '+shared.join('; ')+'.':'',no.length?'No table: '+no.join(', ')+'.':'',twice.size?'Listed more than once, the last one is used: '+[...twice].join(', ')+'.':'',bad.length?'No villa number, will be skipped: '+bad.join('; ')+'.':''].filter(Boolean).join(' ');
};
$('paste').addEventListener('click',()=>{found();$('many').showModal()});
$('fList').addEventListener('input',found);
$('manyF').addEventListener('submit',async e=>{
 e.preventDefault();if(saving)return;
 const{m}=parse($('fList').value);if(!m.size){$('manyE').textContent='No villas found. Copy the heading row too, or use villa, table, names.';return}
 saving=true;$('manyGo').disabled=true;$('found').textContent=`Saving ${m.size}…`;
 const rows=[...m].map(([k,v])=>{
  const o=S.villas[k]||{},n={...o,name:v.name,table:v.table||o.table||'',note:v.note||o.note||'',guests:o.guests?.length?o.guests:v.names.map(name=>({name}))};
  if(v.pax)n.pax=v.pax;return[k,n];
 });
 try{await saveAll(rows);$('fList').value='';$('many').close()}
 catch{$('found').textContent='';$('manyE').textContent='The list did not save fully. Check your connection and tap Save list again.'}
 saving=false;$('manyGo').disabled=false;
});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
const mode=b=>{by=b;q.inputMode=b=='name'||b=='map'?'text':'numeric';q.placeholder={villa:'Villa number',name:'Guest name',table:'Table number',map:'Find on the map'}[b]};
document.querySelectorAll('[data-by]').forEach(b=>b.addEventListener('click',()=>{const back=b.dataset.by==by&&by!='villa';mode(back?'villa':b.dataset.by);q.value='';draw();q.blur();if(by!='map'&&!back)q.focus()}));
q.addEventListener('input',draw);
$('x').addEventListener('click',()=>{q.value='';draw();q.focus()});
$('edit').addEventListener('click',()=>{if(by=='map')mode('villa');editing=!editing;draw()});
for(const i of['todo','done','all'])$(i).addEventListener('click',()=>{view=i;editing=false;q.value='';draw()});

// admin tools
$('imp').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',async()=>{
 const f=$('file').files[0];$('file').value='';if(!f||saving)return;saving=true;
 try{
  const d=JSON.parse(await f.text()),rows=Object.values(d).filter(v=>v&&v.name).map(v=>{const n=villa(v.name),k=key(n),o=S.villas[k]||{};return[k,{...o,...v,name:n,table:v.table||o.table||'',note:v.note||o.note||''}]});
  if(!rows.length)throw Error();await saveAll(rows);warn(rows.length+' villas imported.');
 }catch{warn('That file could not be imported. Use a guest file made for this portal, and check your connection.')}
 saving=false;
});
const twice=(id,word,run)=>{const b=$(id),was=b.textContent;let t;b.addEventListener('click',async()=>{
 if(b.textContent!=word){b.textContent=word;t=setTimeout(()=>b.textContent=was,5000);return}
 clearTimeout(t);b.textContent=was;try{await run();warn('');await load()}catch{warn('That did not save. Check your connection and try again.')}
})};
twice('unseat','Tap again: reset all',async()=>ok(await db.from('seated').delete().neq('key','')));
twice('wipe','Tap again: delete all',async()=>ok(await db.from('villas').delete().neq('key','')));
const staffList=async()=>{
 const rows=ok(await db.from('staff').select('*').order('email'));$('staffList').replaceChildren();
 for(const r of rows){const d=el('div',$('staffList')),mine=r.email==me.email;el('span',d).textContent=(r.name?r.name+', ':'')+r.email+' ('+({admin:'Admin',view:'Search only'}[r.role]||'Door')+(mine?', you':'')+')';
  if(!mine){const b=el('button',d,'plain');b.type='button';b.textContent='Remove';b.addEventListener('click',async()=>{if(b.textContent=='Remove'){b.textContent='Tap again';return}
   try{some(await db.from('staff').delete().eq('email',r.email).select());await staffList()}catch{$('staffE').textContent='That did not save. Try again.'}})}}
};
$('staff').addEventListener('click',async()=>{$('staffE').textContent='';$('staffD').showModal();try{await staffList()}catch{$('staffE').textContent='The staff list could not load.'}});
$('staffF').addEventListener('submit',async e=>{
 e.preventDefault();const email=$('sMail').value.trim().toLowerCase();$('staffE').textContent='';
 if(email==me.email){$('staffE').textContent='You cannot change your own access.';return}
 try{some(await db.from('staff').upsert({email,name:tidy($('sName').value),role:$('sRole').value}).select());$('staffF').reset();await staffList()}catch{$('staffE').textContent='That did not save. Try again.'}
});
$('pw').addEventListener('click',()=>{$('pwF').reset();$('pwE').textContent='';$('pwD').showModal()});
$('pwF').addEventListener('submit',async e=>{
 e.preventDefault();if($('pw1').value!=$('pw2').value){$('pwE').textContent='The two passwords are not the same.';return}
 const{error}=await db.auth.updateUser({password:$('pw1').value});
 if(error)$('pwE').textContent='Not changed: '+error.message;else{$('pwF').reset();$('pwD').close();warn('Your password is changed.')}
});

// loading and live updates
let lastLoad=0;
const load=async()=>{
 const[v,s,m]=await Promise.all([db.from('villas').select('*'),db.from('seated').select('*'),db.from('floor').select('*').eq('id',1).maybeSingle()]);ok(v);ok(s);if(!m.error)S.map=m.data;
 S.villas=Object.fromEntries(v.data.map(r=>[r.key,fromRow(r)]));S.seated=Object.fromEntries(s.data.map(r=>[r.key,r]));
 ready=true;lastLoad=Date.now();draw();
};
const poll=async()=>{
 if(!me||!ready||document.hidden)return;
 try{const rows=ok(await db.from('seated').select('*'));for(const k in S.seated)if(!busy['seated/'+k]&&!rows.some(r=>r.key==k))delete S.seated[k];for(const r of rows)if(!busy['seated/'+r.key])S.seated[r.key]=r;draw();if($('save').dataset.off){delete $('save').dataset.off;warn('');await load()}}
 catch{$('save').dataset.off=1;warn('No connection. The list may be out of date until you are back online.')}
};
const live=()=>{
 const on=c=>p=>{
  if(p.eventType=='DELETE'){local(c,p.old.key,null);return draw()}
  if(p.old?.key&&p.old.key!=p.new.key)local(c,p.old.key,null);
  if(!busy[c+'/'+p.new.key])local(c,p.new.key,c=='villas'?fromRow(p.new):p.new);draw();
 };
 let first=true;
 chan=db.channel('list').on('postgres_changes',{event:'*',schema:'public',table:'villas'},on('villas')).on('postgres_changes',{event:'*',schema:'public',table:'seated'},on('seated')).on('postgres_changes',{event:'*',schema:'public',table:'floor'},()=>load().catch(()=>{}))
  .subscribe(s=>{if(s=='SUBSCRIBED'){if(!first)load().catch(()=>{});first=false}});
};
setInterval(poll,20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me&&ready)Date.now()-lastLoad>120000?load().catch(poll):poll()});

// sign in
const show=inside=>{$('login').hidden=inside;document.querySelector('main').hidden=!inside;$('bar').hidden=!inside;$('edit').hidden=!inside||me?.role!='admin'};
const leave=m=>{
 if(chan)db.removeChannel(chan);chan=null;me=null;ready=false;editing=false;S.villas={};S.seated={};S.map=null;q.value='';$('fList').value='';document.querySelectorAll('dialog[open]').forEach(d=>d.close());draw();show(false);$('loginE').textContent=m||'';
};
const hold=el('section',document.body),holdT=el('p',hold),holdOut=el('button',el('div',hold,'row'),'plain');
hold.hidden=true;hold.id='hold';hold.style.cssText='max-width:420px;margin:32px auto;padding:0 16px;color:#fff;--ink:#fff';holdT.style.cssText='background:#0a1a3ab3;border-radius:8px;padding:10px 14px;margin-bottom:12px';holdT.setAttribute('role','status');holdOut.type='button';holdOut.textContent='Sign out';
let again=0,entering=false;
const bye=m=>{clearTimeout(again);again=0;hold.hidden=true;leave(m)};
const wait=m=>{show(false);$('login').hidden=true;hold.hidden=false;text(holdT,m);holdOut.hidden=!again};
const retry=()=>{clearTimeout(again);again=setTimeout(enter,5000);wait('You are still signed in, but there is no connection. Trying again…')};
const offline=e=>e.name=='AuthRetryableFetchError'||!e.status||e.status>=500||e.status==429;
const enter=async()=>{if(entering)return;entering=true;try{await open()}catch{retry()}finally{entering=false}};
const open=async()=>{
 const ended='Your sign-in has ended. Please sign in again.',{data:{session},error:lost}=await db.auth.getSession();
 if(lost&&offline(lost))return retry();
 if(!session)return bye(lost?ended:'');
 if(hold.hidden)wait('Opening the table finder…');
 const{data:{user},error}=await db.auth.getUser();
 if(error&&error.name!='AuthSessionMissingError'&&offline(error))return retry();
 if(error||!user)return bye(ended);
 const email=user.email.toLowerCase();let row;
 try{row=ok(await db.from('staff').select('*').eq('email',email).maybeSingle())}catch{return retry()}
 if((await db.auth.getSession()).data.session?.user.id!=user.id)return bye();
 clearTimeout(again);again=0;hold.hidden=true;
 if(!row){await db.auth.signOut({scope:'local'});leave('This login is not on the staff list yet. Ask your duty manager to add it.');return}
 me=row;$('me').textContent='Signed in as '+(row.name||email);show(true);warn('Loading the list…');
 try{await load();warn('');live()}catch{warn('The list could not load. Check your connection, then close the page and open it again.')}
};
$('loginF').addEventListener('submit',async e=>{
 e.preventDefault();$('loginE').textContent='';$('loginGo').disabled=true;
 const{error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('pass').value});
 if(error)$('loginE').textContent=error.status==400?'Wrong email or password.':'Could not sign in: '+error.message;else await enter();
 $('pass').value='';$('loginGo').disabled=false;
});
$('out').addEventListener('click',async()=>{await db.auth.signOut({scope:'local'});leave()});
holdOut.addEventListener('click',async()=>{await db.auth.signOut({scope:'local'});bye()});
addEventListener('online',()=>{if(!hold.hidden)enter()});
mode('villa');show(false);$('login').hidden=!/PASTE/.test((window.PORTAL||{}).key||'PASTE');
const C=window.PORTAL||{};
if(!/^https:\/\//.test(C.url||'')||/PASTE/.test(C.key||'PASTE')){$('loginGo').disabled=true;$('loginE').textContent='The portal is not connected to its database yet. Add the project URL and key to config.js.'}
else{db=supabase.createClient(C.url,C.key);db.auth.onAuthStateChange(ev=>{if(ev=='SIGNED_OUT'&&me)setTimeout(()=>leave('You have been signed out.'))});enter()}
}
