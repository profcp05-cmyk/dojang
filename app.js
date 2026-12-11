let S={name:'',belt:0,lv:{},vid:{},custom:[],routines:[],history:[]},view='Today',live=null,item='',cat='All',timer,ref=null,ok=true,chain=Promise.resolve();
const $=id=>document.getElementById(id);
const x=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function save(){if(!ok)return;const d=JSON.parse(JSON.stringify(S));
 if(ref)chain=chain.then(()=>ref.set(d)).catch(()=>$('msg').textContent='That change did not save.');
 else try{localStorage.setItem('dojang',JSON.stringify(d))}catch(e){$('msg').textContent='This browser is blocking saves.'}}
const day=t=>new Date(t).toDateString();
function streak(){const s=new Set(S.history.map(h=>day(h.t)));let d=new Date(),n=0;if(!s.has(day(d)))d.setDate(d.getDate()-1);while(s.has(day(d))){n++;d.setDate(d.getDate()-1)}return n}
const grade=i=>i<9?['9th','8th','7th','6th','5th','4th','3rd','2nd','1st'][i]+' geup':['1st','2nd','3rd','4th','5th','6th'][i==23?5:Math.floor((i-9)/3)]+' dan';
const head=(k,t,s)=>`<p class="eye">${k}</p><h1>${t}</h1><p class="sub">${s}</p>`;
const btn=(a,t,v='',c='p')=>`<button class="${c}" data-a="${a}" data-v="${x(v)}">${t}</button>`;
const stat=(k,n,s)=>`<div class="card"><p class="eye">${k}</p><b class="big">${n}</b><small>${s}</small></div>`;
const empty=(t,s,b)=>`<div class="card empty"><h2>${t}</h2><p class="sub">${s}</p>${b}</div>`;
const week=()=>S.history.filter(h=>Date.now()-h.t<6048e5);
const stats=()=>{const w=week();return stat('Sessions',w.length,'this week')+stat('Minutes',w.reduce((a,h)=>a+h.min,0),'training time')+stat('Sets',w.reduce((a,h)=>a+h.sets,0),'completed')};
const belt=i=>`<div class="belt" role="img" aria-label="${B[i][0]} belt" style="background:${B[i][1]}">${B[i][2]?`<i style="background:${B[i][2]}"></i>`:''}</div>`;
const tile=(name,sub,body)=>`<button class="card tile" data-a="open" data-v="${x(name)}" data-s="${x((name+' '+sub).toLowerCase())}"><h3>${x(name)}</h3><small>${sub}</small>${body}</button>`;
const search='<input type="search" id="q" placeholder="Search" aria-label="Search">';
const yt=u=>(u.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)||[])[1];
const routineCard=(r,i)=>`<div class="card"><h3>${x(r.name)}</h3><small>${(r.items||[]).length} items</small><p>${btn('go','Start',i)} ${btn('edit','Edit',i,'')}</p></div>`;
const options=()=>[...P.map(p=>p[0]),...T.map(t=>t[0]),...E,...S.custom].map(n=>`<option>${x(n)}</option>`).join('');
let editing=0;
const views={
Today(){return head(new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'}),S.name?'Welcome back, '+x(S.name.split(' ')[0]):'Welcome','Your next session is waiting. Pick a routine and get on the mat.')+
`<div class="card hero"><div><p class="eye gold">Current streak</p><b class="huge">${streak()}</b> days</div><div><p class="eye">${S.routines.length?'Train':'Get started'}</p><h2>${S.routines.length?'Your routines':'Build your first routine'}</h2>${btn('tab',S.routines.length?'Choose a routine':'+ Create a routine','Routines')}</div></div><h2>This week</h2><div class="grid">${stats()}</div>`},
Patterns(){return head('Chang Hon tul','Patterns','The full ITF syllabus from Chon-Ji to Tong-Il.')+search+[['Foundations',0,3],['Intermediate',3,6],['Advanced colour belt',6,9],['Black belt',9,24]].map(([g,a,b])=>`<section><h2>${g}</h2><div class="grid">${P.slice(a,b).map((p,k)=>tile(p[0],p[3]+' · '+grade(a+k),`<p class="foot">${p[1]} movements <span>${LV[S.lv[a+k]||0]}</span></p>`)).join('')}</div></section>`).join('')},
Techniques(){return head('Technique library','Techniques','Kicks, strikes, blocks and stances in ITF terminology.')+`<p class="chips">${['All','Kicks','Strikes','Blocks','Stances','Fundamentals'].map(c=>btn('cat',c,c,c==cat?'on':'')).join('')}</p>${search}<section><div class="grid two">${T.filter(t=>cat=='All'||t[2]==cat).map(t=>tile(t[0],t[1]+' · '+t[2],`<p class="sub">${t[3]}</p>`)).join('')}</div></section>`},
Item(){const i=P.findIndex(p=>p[0]==item),p=P[i],t=T.find(t=>t[0]==item),u=S.vid[item]||'';
return btn('tab','← Back',p?'Patterns':'Techniques','')+head(p?p[3]+' · '+grade(i):t[1]+' · '+t[2],item,p?p[1]+' movements. '+p[2]+'.':t[3])+
`<div class="card">${p?`<label>Progress <select data-lv="${i}">${LV.map((l,j)=>`<option value="${j}" ${(S.lv[i]||0)==j?'selected':''}>${l}</option>`).join('')}</select></label>`:''}
<h2>Demonstration</h2>${yt(u)?`<iframe src="https://www.youtube.com/embed/${yt(u)}" title="Demo video" allowfullscreen></iframe>`:''}<p><a class="btn" target="_blank" rel="noopener" href="${x(u||'https://www.youtube.com/results?search_query='+encodeURIComponent('ITF taekwondo '+item))}">${u?'Open my video':'Find a video on YouTube'}</a></p><input id="vu" placeholder="Paste an https video link" aria-label="Video link" value="${x(u)}"> ${btn('vsave','Save link')}</div>`},
Routines(){const r=S.routines[editing];return head('Your training','Routines','Build sessions from exercises, techniques and patterns, then log every set.')+
`<p><input id="rn" placeholder="New routine name" aria-label="Routine name"> ${btn('new','+ New routine')}</p>`+(r?`<div class="grid">${S.routines.map(routineCard).join('')}</div><div class="card"><h2>Editing: ${x(r.name)}</h2>${(r.items||[]).map((it,j)=>`<div class="line"><span>${x(it.n)}</span>${amount(it)} ${btn('rm','Remove',j,'')}</div>`).join('')}
<div class="line"><select id="in" aria-label="Exercise">${options()}</select><label>Sets <input id="is" type="number" min="1" max="20" value="3"></label><label>Reps <input id="ir" type="number" min="1" value="10"></label>${btn('add','Add')}</div>
<div class="line"><input id="cu" placeholder="Your own exercise" aria-label="Your own exercise">${btn('cust','Add to list','','')}${btn('del','Delete routine','','')}</div></div>`:empty('No routines yet','Name one above, or start from a template.',btn('tpl','Use beginner template')))},
History(){return head('Training log','History','Every session you’ve logged, newest first.')+`<div class="grid">${stats()}${stat('Streak',streak(),'days')}</div>`+(S.history.length?`<div class="card"><h2>Minutes, last 7 days</h2><div class="bars">${[6,5,4,3,2,1,0].map(n=>{const d=new Date();d.setDate(d.getDate()-n);const m=S.history.filter(h=>day(h.t)==day(d)).reduce((a,h)=>a+h.min,0);return `<span><i style="height:${Math.min(100,m*2)}px"></i>${d.toLocaleDateString('en-AU',{weekday:'short'})}<br>${m}</span>`}).join('')}</div></div>`+S.history.map(h=>`<div class="card line"><span><b>${x(h.name)}</b><small>${new Date(h.t).toLocaleDateString('en-AU')}</small></span>${h.sets} sets · ${h.min} min</div>`).join(''):empty('Nothing logged yet','Run a routine and your sessions will appear here.',btn('tab','Go to routines','Routines')))},
Profile(){const next=B[S.belt+1],req=S.belt?N[S.belt]:[],pc=req.length?Math.round(req.reduce((a,i)=>a+(S.lv[i]||0),0)/(req.length*3)*100):0,[rank,col]=B[S.belt][0].split(', ');
return head('Profile',x(S.name||'Your profile'),'Your rank, and the tul between you and the next belt.')+`<div class="grid two"><div class="card"><p class="eye">Current rank</p><h2 class="big">${rank}</h2><small>${col||'Black belt'}</small>${belt(S.belt)}</div>
<div class="card"><p class="eye gold">Next promotion</p>${next?`<h2>To ${next[0]}</h2><b class="big">${pc}%</b><progress max="100" value="${pc}"></progress>${req.map(i=>`<div class="line"><span>${P[i][0]}</span>${LV[S.lv[i]||0]}</div>`).join('')||'<p>Practise Saju Jirugi and Saju Makgi.</p>'}<small>Requirements vary between clubs.</small>`:'<h2>Top of the ladder</h2>'}</div></div>
<div class="card"><h2>Name and rank</h2><p><label>Name <input id="nm" value="${x(S.name)}"></label></p><p><label>Belt <select id="bt">${B.map((v,i)=>`<option value="${i}" ${i==S.belt?'selected':''}>${v[0]}</option>`).join('')}</select></label></p>${btn('prof','Save profile')}</div>
<div class="card"><h2>Backup</h2>${btn('export','Save a backup','','')} <label class="btn">Restore<input id="imp" type="file" accept=".json" hidden></label></div>`},
Session(){return head('<span id="clock"></span>',x(live.name),'Tap each set as you finish it.')+live.items.map((it,j)=>`<div class="card line"><span><b>${x(it.n)}</b><small>${it.s} sets of ${it.r}</small></span>${it.done.map((d,k)=>btn('set',k+1,j+','+k,d?'p':'')).join('')}</div>`).join('')+btn('fin','Finish and save')+' '+btn('quit','Discard','','')}};
const type=n=>{const c=T.find(t=>t[0]==n)?.[2];return P.some(p=>p[0]==n)||c=='Fundamentals'?'run':c=='Stances'||n.includes('(seconds)')?'secs':'reps'};
const amount=t=>type(t.n)=='run'?t.s+' times through':t.s+' sets × '+t.r+(type(t.n)=='secs'?' seconds':' reps');
const fields=n=>{const k=type(n);$('is').previousSibling.textContent=k=='run'?'Times through ':'Sets ';$('ir').parentNode.hidden=k=='run';$('ir').previousSibling.textContent=k=='secs'?'Seconds ':'Reps ';$('ir').value=k=='secs'?30:10};
const last=n=>{for(const h of S.history){const t=h.items?.find(t=>t.n==n);if(t)return t.sets}};
function start(name,items){live={name,start:Date.now(),items:items.map(t=>{const p=last(t.n);return{n:t.n,sets:Array.from({length:t.s},(_,k)=>({reps:p?.[k]?.reps||t.r,done:false}))}})};view='Session';scrollTo(0,0)}
views.Session=()=>head('<span id="clock"></span>',x(live.name),`${live.items.reduce((n,t)=>n+t.sets.filter(s=>s.done).length,0)} sets and run-throughs done`)+
`<p><label>Rest timer <select id="rs">${[30,60,90,120,180].map(n=>`<option value="${n}" ${(S.rest||60)==n?'selected':''}>${n} seconds</option>`).join('')}</select></label></p>`+
live.items.map((t,i)=>{const k=type(t.n),run=k=='run',unit=k=='secs'?'Seconds':'Reps',p=last(t.n);return `<div class="card"><h3>${x(t.n)}</h3><table><tr><th>${run?'Run-through':'Set'}</th>${run?'':`<th>Last time</th><th>${unit}</th>`}<th>Done</th></tr>${t.sets.map((s,j)=>`<tr class="${s.done?'done':''}"><td>${j+1}</td>${run?'':`<td>${p?.[j]?.reps||'–'}</td><td><input type="number" min="0" data-w="${i},${j},reps" value="${x(s.reps)}" aria-label="${unit}"></td>`}<td>${btn('set','✓',i+','+j,s.done?'p':'')}</td></tr>`).join('')}</table>${btn('more',run?'+ Add run-through':'+ Add set',i,'')}</div>`}).join('')+
`<p><select id="ax" aria-label="Exercise">${options()}</select> ${btn('addex','+ Add exercise','','')}</p>${btn('fin','Finish and save')} ${btn('quit','Discard','','')}`;
const chart=(title,rows)=>{const m=Math.max(1,...rows.map(r=>r[1]));return `<div class="card"><h2>${title}</h2>${rows.map(r=>`<div class="hbar"><span>${x(r[0])}</span><i><b style="width:${r[1]/m*100}%"></b></i>${r[1]}</div>`).join('')}</div>`};
const oldHistory=views.History;
views.History=()=>{const wk=[7,6,5,4,3,2,1,0].map(w=>[w?w+' wk ago':'This week',S.history.filter(h=>Math.floor((Date.now()-h.t)/6048e5)==w)]);
const kind=n=>P.some(p=>p[0]==n)?'Patterns':T.find(t=>t[0]==n)?.[2]||'Exercises',c={};S.history.forEach(h=>h.items?.forEach(t=>c[kind(t.n)]=(c[kind(t.n)]||0)+t.sets.length));
return oldHistory()+`<div class="grid two">${chart('Minutes per week',wk.map(([l,h])=>[l,h.reduce((n,s)=>n+s.min,0)]))}${chart('Sessions per week',wk.map(([l,h])=>[l,h.length]))}${Object.keys(c).length?chart('Sets and run-throughs by type',Object.entries(c)):''}${chart('Pattern progress',LV.map((l,j)=>[l,P.filter((p,i)=>(S.lv[i]||0)==j).length]))}</div>`};
const oldToday=views.Today;
views.Today=()=>oldToday()+`<p>${live?btn('tab','Resume session','Session'):btn('blank','▶ Start empty session')}</p>`;
const svg=(label,body)=>`<figure class="card"><svg viewBox="0 0 200 160" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="3">${body}</svg><figcaption>${label}</figcaption></figure>`;
const feet=(a,b,wa,wb)=>`<ellipse cx="${a[0]}" cy="${a[1]}" rx="12" ry="24"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="${b[2]||12}" ry="${b[3]||24}"/><g fill="currentColor" stroke="none" font-size="14" text-anchor="middle"><text x="${a[0]}" y="${a[1]+40}">${wa}</text><text x="${b[0]}" y="${b[1]+40}">${wb}</text></g>`;
const cross=svg('Floor line: a cross. Turn to face each of the four directions.','<path d="M100 20V140M40 80H160"/><g fill="currentColor" stroke="none" font-size="12" text-anchor="middle"><text x="100" y="14">Front</text><text x="100" y="156">Back</text><text x="22" y="84">Left</text><text x="178" y="84">Right</text></g>');
const DIA={'Saju jirugi':cross,'Saju makgi':cross,'Saju tulgi':cross,'Chon-Ji':cross,'Dan-Gun':svg('Floor line: shaped like a capital I.','<path d="M50 25H150M100 25V135M50 135H150"/>'),
'Walking stance':svg('Top view. About 1½ shoulder widths long, weight 50/50.',feet([75,45],[125,100],'50%','50%')),
'L-stance':svg('Top view. About 1½ shoulder widths, back foot turned, weight 70/30.',feet([100,40],[100,115,24,12],'30%','70%')),
'Sitting stance':svg('Top view. About 1½ shoulder widths wide, weight 50/50.',feet([45,75],[155,75],'50%','50%'))};
DIA['Taegeuk Il Jang']=svg('Floor line: three cross lines joined down the middle. Start at the bottom.','<path d="M40 20H160M40 80H160M40 140H160M100 20V140"/>');
const HOW={Kicks:['Raise the knee first (chamber).','Turn the supporting foot as the kick needs.','Strike, then pull back before setting the foot down.'],Strikes:['Start from a balanced stance.','Drive from the hips and pull the other hand back.','Tense and breathe out on impact.'],Blocks:['Prepare by crossing the arms.','Turn the hips into the block.','Finish with the arm firm, eyes on the attacker.'],Stances:['Set your feet using the diagram.','Check where your weight sits.','Hold for 20 to 30 seconds and keep your back straight.'],Fundamentals:['Bow and take the ready stance.','Work through each direction slowly, one movement per count.','Repeat on the other side and finish where you started.']};
const oldItem=views.Item;
views.Item=()=>{const t=T.find(t=>t[0]==item),i=P.findIndex(p=>p[0]==item);return oldItem()+(DIA[item]||'')+(item=='Taegeuk Il Jang'?`<div class="card"><h2>All 18 movements</h2><p>Start in ready stance facing the front.</p><ol>${IL.map(s=>`<li>${s}</li>`).join('')}</ol></div>`:HOW[t?.[2]]?`<div class="card"><h2>How to practise</h2><ol>${HOW[t[2]].map(s=>`<li>${s}</li>`).join('')}</ol></div>`:'')+
(i>=0?`<div class="card"><h2>How to practise</h2><p>Learn it in small blocks, then run all ${P[i][1]} movements slowly, then at full power. Aim to finish on your starting spot.</p></div>`:'')+
(i<11&&i>=0||t?.[2]=='Fundamentals'?'<p><a class="btn" target="_blank" rel="noopener" href="https://users.ox.ac.uk/~outkd/Patterns.html">Oxford University club’s pattern guides</a></p>':'')+
`<div class="card"><h2>My notes</h2><textarea id="note" rows="5" aria-label="My notes">${x(S.notes?.[item]||'')}</textarea></div>`};
document.addEventListener('input',e=>{const w=e.target.dataset?.w;if(!w||!live)return;const[i,j,k]=w.split(',');live.items[i].sets[j][k]=e.target.value;try{localStorage.setItem('dojang-live',JSON.stringify(live))}catch(e){}});
document.addEventListener('change',e=>{if(e.target.id=='note'){(S.notes||={})[item]=e.target.value;save()}if(e.target.id=='in')fields(e.target.value);if(e.target.id=='rs'){S.rest=+e.target.value;save()}});
function clock(){const c=$('clock');if(c&&live){const s=Math.floor((Date.now()-live.start)/1000);c.textContent='Training · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}}
function rest(n){clearInterval(timer);const el=$('rest'),end=Date.now()+n*1000;const tick=()=>{const l=Math.ceil((end-Date.now())/1000);el.hidden=l<=0;if(l<=0){clearInterval(timer);if(n)navigator.vibrate?.(300)}else el.firstElementChild.textContent='Rest '+l+'s'};tick();if(n)timer=setInterval(tick,250)}
function draw(){try{localStorage.setItem('dojang-live',JSON.stringify(live))}catch(e){}
$('nav').innerHTML='<div class="logo"><svg viewBox="0 0 100 100" width="46" height="46" aria-hidden="true" style="background:#ecf1fa;border-radius:10px;vertical-align:middle" fill="#222b45"><path d="M33 22 L40 22 L41 27 L32 27Z"/><path d="M32 25 L42 26 L50 31 L53 52 L52 61 L37 61 L36 46 L28 32Z"/><path d="M44 47 L63 37 L80 25 L85 32 L68 47 L51 61Z"/><path d="M80 26 L88 20 L93 15 L95 18 L91 27 L84 31Z"/><path d="M37 56 L52 59 L48 74 L47 88 L40 89 L39 73Z"/><path d="M41 87 L46 87 L48 93 L33 95 L32 93 L40 91Z"/><path d="M33 26 L23 35 L19 47 L33 52 L35 46 L27 43 L36 34Z"/><path d="M44 27 L53 36 L59 29 L58 21 L65 20 L66 30 L55 45 L43 37Z"/><path d="M39 57 L33 68 L37 70 L43 59Z"/><ellipse cx="36.5" cy="16.5" rx="7" ry="7.5"/><path d="M37 53L53 52" stroke="#ecf1fa" stroke-width="1.2"/></svg> DOJANG</div>'+['Today','Patterns','Techniques','Routines','History','Profile',...(live?['Session']:[])].map(v=>btn('tab',v,v,v==view?'on':'')).join('');$('app').innerHTML=views[view]();if($('in')&&view=='Routines')fields($('in').value);clock()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,[i,j]=v.split(',').map(Number),r=S.routines[editing];
 if(a=='tab'){view=v;scrollTo(0,0)}
 else if(a=='open'){item=v;view='Item';scrollTo(0,0)}
 else if(a=='cat')cat=v;
 else if(a=='vsave'){const u=$('vu').value.trim();if(u&&!u.startsWith('https://')){$('msg').textContent='The link must start with https://';return}S.vid[item]=u;save()}
 else if(a=='new'){const n=$('rn').value.trim();if(!n)return $('rn').focus();editing=S.routines.push({name:n,items:[]})-1;save()}
 else if(a=='tpl'){editing=S.routines.push({name:'Beginner session',items:[['Front snap kick',3,10],['Push-ups',3,10],['Chon-Ji',3,1]].map(([n,s,r])=>({n,s,r}))})-1;save()}
 else if(a=='edit')editing=i;
 else if(a=='cust'){const n=$('cu').value.trim();if(!n)return;S.custom.push(n);save()}
 else if(a=='add'){(r.items||=[]).push({n:$('in').value,s:Math.min(20,Math.max(1,+$('is').value|0)),r:Math.max(1,+$('ir').value|0)});save()}
 else if(a=='rm'){r.items.splice(i,1);save()}
 else if(a=='del'){if(b.textContent!='Tap again to delete'){b.textContent='Tap again to delete';return}S.routines.splice(editing,1);editing=0;save()}
 else if(a=='go'){const g=S.routines[i];if(!g.items?.length)editing=i;else start(g.name,g.items)}
 else if(a=='blank')start('Free session',[])
 else if(a=='set'){const t=live.items[i].sets[j];t.done=!t.done;if(t.done)rest(S.rest||60)}
 else if(a=='more'){const l=live.items[i].sets;l.push({...l[l.length-1],done:false})}
 else if(a=='addex')live.items.push({n:$('ax').value,sets:[{reps:type($('ax').value)=='secs'?30:type($('ax').value)=='run'?1:10,done:false}]})
 else if(a=='fin'){const items=live.items.map(t=>({n:t.n,sets:t.sets.filter(s=>s.done)})).filter(t=>t.sets.length);if(!items.length){$('msg').textContent='Tick at least one set first.';return}S.history.unshift({name:live.name,t:Date.now(),min:Math.max(1,Math.round((Date.now()-live.start)/6e4)),sets:items.reduce((n,t)=>n+t.sets.length,0),items});S.history=S.history.slice(0,300);live=null;view='History';rest(0);save()}
 else if(a=='quit'){live=null;view='Today';rest(0)}
 else if(a=='skip')return rest(0);
 else if(a=='prof'){S.name=$('nm').value.trim();S.belt=+$('bt').value;save()}
 else if(a=='export'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l.download='dojang-backup.json';l.click();return}
 $('msg').textContent='';draw()});
document.addEventListener('input',e=>{if(e.target.id!='q')return;const q=e.target.value.toLowerCase();document.querySelectorAll('.tile').forEach(t=>t.hidden=!t.dataset.s.includes(q))});
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.lv){S.lv[t.dataset.lv]=+t.value;save()}else if(t.id=='imp'){try{const d=JSON.parse(await t.files[0].text());if(!Array.isArray(d.history)||!Array.isArray(d.routines))throw 0;Object.assign(S,d);save();draw()}catch{$('msg').textContent='That is not a Dojang backup.'}}});
setInterval(clock,1000);
(async()=>{try{
 // the claude.ai copy saves to your account; the installed app saves on the phone
 const db=window.claude&&await claude.use('db'),user=window.claude&&await claude.use('user'),id=db&&user&&await user.id();
 if(id){ref=db.doc('data/users/'+id+'/state');const s=await ref.get();if(s.exists)Object.assign(S,JSON.parse(JSON.stringify(s.data())))}
 else Object.assign(S,JSON.parse(localStorage.getItem('dojang'))||{});
 live=JSON.parse(localStorage.getItem('dojang-live'));if(live&&!live.items.every(t=>t.sets))live=null
}catch(e){if(ref){ok=false;$('msg').textContent='Could not load your log, so changes will not be saved. Reload to retry.'}}
if(S.notes?.['Il Jang']){S.notes['Taegeuk Il Jang']=S.notes['Il Jang'];delete S.notes['Il Jang']}
draw();if(!window.claude&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')})();
