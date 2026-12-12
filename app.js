/* Dojang: app logic. Sections: state, helpers, views, actions, startup. Data lives in data.js. */
let S={ctype:{},name:'',club:'',since:'',grading:'',belt:0,lv:{},vid:{},notes:{},custom:[],routines:[],history:[],total:0,rest:60};
let view='Today',live=null,item='',cat='All',editing=0,pcat='All',ctype='reps',timer,tlabel='Rest',ref=null,ok=true,chain=Promise.resolve();

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const x=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CATS=['All','Kicks','Strikes','Blocks','Stances','Fundamentals','Line work'];
const PCATS=['All','Patterns',...CATS.slice(1),'Conditioning','Mine'];
const day=t=>new Date(t).toDateString();
const grade=i=>i<9?['9th','8th','7th','6th','5th','4th','3rd','2nd','1st'][i]+' geup':['1st','2nd','3rd','4th','5th','6th'][i==23?5:Math.floor((i-9)/3)]+' dan';
const head=(k,t,s)=>`<p class="eye">${k}</p><h1>${t}</h1><p class="sub">${s}</p>`;
const btn=(a,t,v='',c='p')=>`<button class="${c}" data-a="${a}" data-v="${x(v)}">${t}</button>`;
const stat=(k,n,s)=>`<div class="card"><p class="eye">${k}</p><b class="big">${n}</b><small>${s}</small></div>`;
const empty=(t,s,b)=>`<div class="card empty"><h2>${t}</h2><p class="sub">${s}</p>${b}</div>`;
const yt=u=>(u.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)||[])[1];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,+v|0));
const belt=i=>`<div class="belt" role="img" aria-label="${B[i][0]} belt" style="background:${B[i][1]}">${B[i][2]?`<i style="background:${B[i][2]}"></i>`:''}</div>`;
const ladder=()=>`<div class="ladder" role="img" aria-label="Belt ladder">${B.map((b,i)=>`<i class="${i==S.belt?'cur':''}" style="background:linear-gradient(90deg,${b[1]} 65%,${b[2]||b[1]} 65%)"></i>`).join('')}</div>`;
const tile=(name,sub,body)=>`<button class="card tile" data-a="open" data-v="${x(name)}" data-s="${x((name+' '+sub).toLowerCase())}"><h3>${x(name)}</h3><small>${sub}</small>${body}</button>`;
const search='<input type="search" id="q" placeholder="Search" aria-label="Search">';

function save(){if(!ok)return;const d=JSON.parse(JSON.stringify(S));
 if(ref)chain=chain.then(()=>ref.set(d)).catch(()=>$('msg').textContent='That change did not save.');
 else try{localStorage.setItem('dojang',JSON.stringify(d))}catch(e){$('msg').textContent='This browser is blocking saves.'}}

/* what each exercise is measured in: run-throughs, reps, seconds or lines */
const type=n=>S.ctype?.[n]||(()=>{const c=T.find(t=>t[0]==n)?.[2];return P.some(p=>p[0]==n)||c=='Fundamentals'?'run':c=='Stances'||/seconds/.test(n)?'secs':c=='Line work'?'lines':'reps'})();
const unit=k=>({secs:'seconds',lines:'lines',reps:'reps',run:'times through'})[k];
const ulabel=k=>({secs:'Seconds',lines:'Lines',reps:'Reps',run:'Times'})[k];
const dflt=k=>({secs:30,lines:4,run:1,reps:10})[k];
const amount=t=>type(t.n)=='run'?`${t.s} times through`:`${t.s} sets × ${t.r} ${unit(type(t.n))}`;
const last=n=>{for(const h of S.history){const t=h.items?.find(t=>t.n==n);if(t)return t.sets}};
const kind=n=>P.some(p=>p[0]==n)?'Patterns':T.find(t=>t[0]==n)?.[2]||(S.custom.includes(n)?'Mine':'Conditioning');
const pool=()=>[...P.map(p=>['Patterns',p[0]]),...T.map(t=>[t[2],t[0]]),...E.map(n=>['Conditioning',n]),...S.custom.map(n=>['Mine',n])];
const picker=()=>`<div class="card"><h2>Add an exercise</h2><p class="chips">${PCATS.map(c=>btn('pcat',c,c,c==pcat?'on':'')).join('')}</p><input type="search" id="pq" placeholder="Search ${pool().length} exercises" aria-label="Search exercises"><div class="pool">${pool().filter(([c])=>pcat=='All'||c==pcat).map(([c,n])=>`<button data-a="pickadd" data-v="${x(n)}" data-s="${x(n.toLowerCase())}">${x(n)}</button>`).join('')}</div>
<p class="eye">Or make your own</p><div class="line"><input id="cu" placeholder="Exercise name" aria-label="Your own exercise">${['reps','secs','lines','run'].map(k=>btn('ctype',ulabel(k),k,k==ctype?'on':'')).join('')}${btn('cust','Create and add')}</div></div>`;

/* training numbers */
const week=()=>S.history.filter(h=>Date.now()-h.t<6048e5);
const total=()=>Math.max(S.total||0,S.history.length);
const dayNo=t=>{const d=new Date(t);return Math.round(new Date(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
function streaks(){const k=[...new Set(S.history.map(h=>dayNo(h.t)))].sort((a,b)=>a-b);let best=0,run=0;k.forEach((n,i)=>{run=i&&n==k[i-1]+1?run+1:1;best=Math.max(best,run)});
 let cur=0,n=dayNo(Date.now());if(!k.includes(n))n--;while(k.includes(n)){cur++;n--}return{cur,best}}
const stats=()=>{const w=week();return stat('Sessions',w.length,'this week')+stat('Minutes',w.reduce((a,h)=>a+h.min,0),'training time')+stat('Sets',w.reduce((a,h)=>a+h.sets,0),'completed')};
const strip=()=>{const m=new Date();m.setDate(m.getDate()-((m.getDay()+6)%7));return `<div class="strip">${'MTWTFSS'.split('').map((l,i)=>{const c=new Date(m);c.setDate(m.getDate()+i);const on=S.history.some(h=>day(h.t)==day(c));return `<span class="${on?'on':''}">${l}<b>${on?'✓':'·'}</b></span>`}).join('')}</div>`};
function totals(){const m={kicks:0,strikes:0,blocks:0,runs:0,lines:0,held:0,sets:0,best:0,most:0,count:{}};
 S.history.forEach(h=>{m.best=Math.max(m.best,h.min);m.most=Math.max(m.most,h.sets);h.items?.forEach(t=>{const k=kind(t.n),ty=type(t.n);t.sets.forEach(s=>{const r=+s.reps||0;m.sets++;m.count[t.n]=(m.count[t.n]||0)+1;
  if(k=='Kicks')m.kicks+=r;else if(k=='Strikes')m.strikes+=r;else if(k=='Blocks')m.blocks+=r;if(ty=='run')m.runs++;else if(ty=='lines')m.lines+=r;else if(ty=='secs')m.held+=r})})});return m}
const BADGES=[['Sessions',()=>total(),[[1,'First step'],[7,'Getting started'],[15,'Building a habit'],[30,'Committed'],[50,'Dedicated'],[100,'Centurion']]],
['Kicks thrown',m=>m.kicks,[[50,'Warm legs'],[250,'Kicker'],[1000,'Thousand kicks'],[5000,'Kick machine']]],
['Punches and strikes',m=>m.strikes,[[50,'First punches'],[250,'Hard hitter'],[1000,'Thousand strikes']]],
['Blocks',m=>m.blocks,[[50,'Guard up'],[250,'The wall'],[1000,'Iron guard']]],
['Pattern run-throughs',m=>m.runs,[[10,'Pattern starter'],[50,'Tul regular'],[200,'Pattern master']]],
['Line work (lines)',m=>m.lines,[[10,'Down the floor'],[50,'Floor walker'],[200,'Line legend']]],
['Minutes held in stances',m=>Math.round(m.held/60),[[5,'Steady'],[30,'Rooted'],[120,'Immovable']]],
['Hours trained',()=>Math.floor(S.history.reduce((a,h)=>a+h.min,0)/60),[[1,'First hour'],[10,'Ten hours'],[50,'Fifty hours']]],
['Best streak (days)',()=>streaks().best,[[3,'Three days'],[7,'One week'],[14,'Fortnight'],[30,'A month']]],
['Patterns exam ready',()=>P.filter((p,i)=>S.lv[i]==3).length,[[1,'First one'],[5,'Five tul'],[12,'Halfway'],[24,'All 24']]]];
const chart=(title,rows)=>{const m=Math.max(1,...rows.map(r=>r[1]));return `<div class="card"><h2>${title}</h2>${rows.map(r=>`<div class="hbar"><span>${x(r[0])}</span><i><b style="width:${r[1]/m*100}%"></b></i>${r[1]}</div>`).join('')}</div>`};

/* ready-made routines: [name, [[exercise, sets, reps]]] */
const TPL=[['White belt basics',[['Saju jirugi',3,1],['Saju makgi',3,1],['Taegeuk Il Jang',3,1],['Front kick',3,10],['Low block',3,10],['Sitting stance',3,30]]],
['Kicking day',[['Front kick',3,10],['Turning kick',3,10],['Side piercing kick',3,10],['Pushing kick',3,10],['Hip flexor stretch (seconds)',2,30]]],
['Warm-up and stretch',[['Jumping jacks (seconds)',2,30],['High knees (seconds)',2,30],['Hip flexor stretch (seconds)',2,30],['Front split stretch (seconds)',2,30]]],
['Pattern practice',[['Chon-Ji',3,1],['Dan-Gun',3,1],['Do-San',3,1]]],
['Fitness circuit',[['Push-ups',3,10],['Squats',3,15],['Sit-ups',3,15],['Burpees',3,8],['Plank (seconds)',3,30]]]];

/* diagrams and tips */
const svg=(label,body)=>`<figure class="card"><svg viewBox="0 0 200 160" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="3">${body}</svg><figcaption>${label}</figcaption></figure>`;
const feet=(a,b,wa,wb)=>`<ellipse cx="${a[0]}" cy="${a[1]}" rx="12" ry="24"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="${b[2]||12}" ry="${b[3]||24}"/><g fill="currentColor" stroke="none" font-size="14" text-anchor="middle"><text x="${a[0]}" y="${a[1]+40}">${wa}</text><text x="${b[0]}" y="${b[1]+40}">${wb}</text></g>`;
const cross=svg('Floor line: a cross. Turn to face each of the four directions.','<path d="M100 20V140M40 80H160"/><g fill="currentColor" stroke="none" font-size="12" text-anchor="middle"><text x="100" y="14">Front</text><text x="100" y="156">Back</text><text x="22" y="84">Left</text><text x="178" y="84">Right</text></g>');
const DIA={'Saju jirugi':cross,'Saju makgi':cross,'Saju tulgi':cross,'Chon-Ji':cross,
'Dan-Gun':svg('Floor line: shaped like a capital I.','<path d="M50 25H150M100 25V135M50 135H150"/>'),
'Taegeuk Il Jang':svg('Floor line: three cross lines joined down the middle. Start at the bottom.','<path d="M40 20H160M40 80H160M40 140H160M100 20V140"/>'),
'Walking stance':svg('Top view. About 1½ shoulder widths long, weight 50/50.',feet([75,45],[125,100],'50%','50%')),
'L-stance':svg('Top view. About 1½ shoulder widths, back foot turned, weight 70/30.',feet([100,40],[100,115,24,12],'30%','70%')),
'Sitting stance':svg('Top view. About 1½ shoulder widths wide, weight 50/50.',feet([45,75],[155,75],'50%','50%'))};
const HOW={Kicks:['Raise the knee first (chamber).','Turn the supporting foot as the kick needs.','Strike, then pull back before setting the foot down.'],Strikes:['Start from a balanced stance.','Drive from the hips and pull the other hand back.','Tense and breathe out on impact.'],Blocks:['Prepare by crossing the arms.','Turn the hips into the block.','Finish with the arm firm, eyes on the attacker.'],Stances:['Set your feet using the diagram.','Check where your weight sits.','Hold for 20 to 30 seconds and keep your back straight.'],Fundamentals:['Bow and take the ready stance.','Work through each movement slowly, one per count.','Repeat on the other side and finish where you started.']};

/* ---------- views ---------- */
const views={
Today(){const first=S.name?x(S.name.split(' ')[0]):'';return head(new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'}),first?'Welcome back, '+first:'Welcome','Your next session is waiting. Pick a routine and get on the mat.')+strip()+
`<div class="card hero"><div><p class="eye gold">Current streak</p><b class="huge">${streaks().cur}</b> days</div><div><p class="eye">${S.routines.length?'Train':'Get started'}</p><h2>${S.routines.length?'Your routines':'Build your first routine'}</h2>${live?btn('tab','Resume session','Session'):btn('tab',S.routines.length?'Choose a routine':'+ Create a routine','Routines')} ${live?'':btn('blank','Free session','','')}</div></div>
${S.routines.length?`<h2>Quick start</h2><div class="grid">${S.routines.slice(0,3).map((r,i)=>`<div class="card"><h3>${x(r.name)}</h3><small>${r.items.length} items</small><p>${btn('go','Start',i)}</p></div>`).join('')}</div>`:''}<h2>This week</h2><div class="grid">${stats()}</div>`},

Patterns(){return head('Chang Hon tul','Patterns','The full ITF syllabus from Chon-Ji to Tong-Il.')+search+[['Foundations',0,3],['Intermediate',3,6],['Advanced colour belt',6,9],['Black belt',9,24]].map(([g,a,b])=>`<section><h2>${g}</h2><div class="grid">${P.slice(a,b).map((p,k)=>tile(p[0],p[3]+' · '+grade(a+k),`<p class="foot">${p[1]} movements <span>${LV[S.lv[a+k]||0]}</span></p>`)).join('')}</div></section>`).join('')},

Techniques(){const list=T.filter(t=>cat=='All'||t[2]==cat);return head('Technique library',`Techniques`,`${T.length} kicks, strikes, blocks, stances and basics in ITF terminology.`)+`<p class="chips">${CATS.map(c=>btn('cat',c,c,c==cat?'on':'')).join('')}</p>${search}<section><div class="grid two">${list.map(t=>tile(t[0],[t[1],t[2]].filter(Boolean).join(' · '),`<p class="sub">${t[3]}</p>`)).join('')}</div></section>`},

Item(){const i=P.findIndex(p=>p[0]==item),p=P[i],t=T.find(t=>t[0]==item),u=S.vid[item]||'';
 const how=item=='Taegeuk Il Jang'?`<h2>All 18 movements</h2><p>Start in ready stance facing the front.</p><ol>${IL.map(s=>`<li>${s}</li>`).join('')}</ol>`:p?`<h2>How to practise</h2><p>Learn it in small blocks, then run all ${p[1]} movements slowly, then at full power. Aim to finish on your starting spot.</p>`:HOW[t[2]]?`<h2>How to practise</h2><ol>${HOW[t[2]].map(s=>`<li>${s}</li>`).join('')}</ol>`:'';
 return btn('tab','← Back',p?'Patterns':'Techniques','')+head(p?p[3]+' · '+grade(i):[t[1],t[2]].filter(Boolean).join(' · '),item,p?p[1]+' movements. '+p[2]+'.':t[3])+
 `<div class="card">${p?`<p class="chips">${LV.map((l,j)=>btn('lvset',l,i+','+j,(S.lv[i]||0)==j?'on':'')).join('')}</p>`:''}<h2>Demonstration</h2>${yt(u)?`<iframe src="https://www.youtube.com/embed/${yt(u)}" title="Demo video" allowfullscreen></iframe>`:''}<p><a class="btn" target="_blank" rel="noopener" href="${x(u||'https://www.youtube.com/results?search_query='+encodeURIComponent('ITF taekwondo '+item))}">${u?'Open my video':'Find a video on YouTube'}</a></p><input id="vu" placeholder="Paste an https video link" aria-label="Video link" value="${x(u)}"> ${btn('vsave','Save link')}</div>`+
 (DIA[item]||'')+(how?`<div class="card">${how}</div>`:'')+(i>=0&&i<11||t?.[2]=='Fundamentals'?'<p><a class="btn" target="_blank" rel="noopener" href="https://users.ox.ac.uk/~outkd/Patterns.html">Oxford University club’s pattern guides</a></p>':'')+
 `<div class="card"><h2>My notes</h2><textarea id="note" rows="5" aria-label="My notes">${x(S.notes[item]||'')}</textarea></div>`},

Routines(){const r=S.routines[editing];
 return head('Your training','Routines','Build sessions from exercises, techniques and patterns, then log every set.')+`<p><input id="rn" placeholder="New routine name" aria-label="Routine name"> ${btn('newr','+ New routine')}</p>`+
 (r?`<div class="grid">${S.routines.map((g,i)=>`<div class="card ${i==editing?'sel':''}"><h3>${x(g.name)}</h3><small>${g.items.length} items</small><p>${btn('go','Start',i)} ${btn('edit','Edit',i,'')}</p></div>`).join('')}</div>
 <div class="card"><h2>Editing</h2><input id="rname" value="${x(r.name)}" aria-label="Routine name">
 ${r.items.map((it,j)=>{const k=type(it.n);return `<div class="line"><span><b>${x(it.n)}</b></span><label>${k=='run'?'Times':'Sets'} <input type="number" min="1" max="20" value="${it.s}" data-ri="${j},s"></label>${k=='run'?'':`<label>${ulabel(k)} <input type="number" min="1" value="${it.r}" data-ri="${j},r"></label>`}${btn('mv',' ↑ ',j+',-1','')}${btn('mv',' ↓ ',j+',1','')}${btn('rm','✕',j,'')}</div>`}).join('')||'<p class="sub">Nothing here yet. Add exercises below.</p>'}
 <div class="line">${btn('dup','Duplicate','','')}${btn('del','Delete routine','','')}</div></div>${picker()}`:empty('No routines yet','Name one above, or start from a ready-made routine below.',''))+
 `<h2>Ready-made routines</h2><div class="grid">${TPL.map((t,i)=>`<div class="card"><h3>${t[0]}</h3><small>${t[1].length} exercises</small><p>${btn('tpl','Add to my routines',i,'')}</p></div>`).join('')}</div>`},

History(){const wk=[7,6,5,4,3,2,1,0].map(w=>[w?w+' wk ago':'This week',S.history.filter(h=>Math.floor((Date.now()-h.t)/6048e5)==w)]),c={};
 S.history.forEach(h=>h.items?.forEach(t=>c[kind(t.n)]=(c[kind(t.n)]||0)+t.sets.length));
 return head('Training log','History','Every session you’ve logged, newest first.')+`<div class="grid">${stats()}${stat('Streak',streaks().cur,'days')}</div>`+(S.history.length?
 `<div class="grid two">${chart('Minutes per week',wk.map(([l,h])=>[l,h.reduce((n,s)=>n+s.min,0)]))}${chart('Sessions per week',wk.map(([l,h])=>[l,h.length]))}${chart('Sets and run-throughs by type',Object.entries(c))}${chart('Most practised',Object.entries(totals().count).sort((a,b)=>b[1]-a[1]).slice(0,6))}${chart('Pattern progress',LV.map((l,j)=>[l,P.filter((p,i)=>(S.lv[i]||0)==j).length]))}</div>`+
 S.history.map(h=>`<div class="card line"><span><b>${x(h.name)}</b><small>${new Date(h.t).toLocaleDateString('en-AU')}</small></span>${h.sets} sets · ${h.min} min</div>`).join(''):empty('Nothing logged yet','Run a routine and your sessions will appear here.',btn('tab','Go to routines','Routines')))},

Profile(){const next=B[S.belt+1],req=S.belt?N[S.belt]:[],pc=req.length?Math.round(req.reduce((a,i)=>a+(S.lv[i]||0),0)/(req.length*3)*100):0,[rank,col]=B[S.belt][0].split(', '),s=streaks(),tt=totals(),mins=S.history.reduce((a,h)=>a+h.min,0);
 const wks=S.grading?Math.ceil((new Date(S.grading)-Date.now())/6048e5):null;
 return head('Profile',x(S.name||'Your profile'),[S.club,S.since?'Training since '+new Date(S.since).getFullYear():''].filter(Boolean).map(x).join(' · ')||'Your rank, and the tul between you and the next belt.')+
 `<div class="grid two"><div class="card"><p class="eye">Current rank</p><h2 class="big">${rank}</h2><small>${col||'Black belt'}</small>${belt(S.belt)}${ladder()}</div>
 <div class="card"><p class="eye gold">Next promotion</p>${next?`<h2>To ${next[0]}</h2><b class="big">${pc}%</b><progress max="100" value="${pc}"></progress>${wks!==null&&wks>=0?`<p>${wks} week${wks==1?'':'s'} to your grading</p>`:''}${req.map(i=>`<div class="line"><span>${P[i][0]}</span>${LV[S.lv[i]||0]}</div>`).join('')||'<p>Practise the Saju patterns and Taegeuk Il Jang.</p>'}<small>Requirements vary between clubs.</small>`:'<h2>Top of the ladder</h2>'}</div></div>
 <div class="grid">${stat('Sessions',total(),'all time')}${stat('Hours',(mins/60).toFixed(1),'trained')}${stat('Best streak',s.best,'days')}${stat('Longest session',tt.best,'minutes')}${stat('Most sets',tt.most,'in one session')}${stat('Kicks',tt.kicks,'thrown')}${stat('Strikes',tt.strikes,'thrown')}${stat('Blocks',tt.blocks,'done')}${stat('Line work',tt.lines,'lines')}${stat('Patterns',tt.runs,'run-throughs')}</div>
 <div class="card"><h2>Badges</h2>${BADGES.map(([l,f,lv])=>{const c=f(tt),nx=lv.find(b=>c<b[0]);return `<h3>${l}</h3><div class="badges">${lv.map(([n,t])=>`<div class="badge ${c>=n?'got':''}"><b>${n}</b>${t}${nx==lv.find(b=>b[0]==n)?`<small>${c} so far</small>`:''}</div>`).join('')}</div>`}).join('')}</div>
 <div class="card"><h2>Your details</h2><div class="form"><label>Name <input id="nm" value="${x(S.name)}"></label><label>Club or school <input id="cl" value="${x(S.club)}"></label><label>Training since <input id="sn" type="date" value="${x(S.since)}"></label><label>Next grading <input id="gd" type="date" value="${x(S.grading)}"></label><label>Belt <select id="bt">${B.map((v,i)=>`<option value="${i}" ${i==S.belt?'selected':''}>${v[0]}</option>`).join('')}</select></label></div><p>${btn('prof','Save profile')}</p></div>
 <div class="card"><h2>Grading path</h2>${B.slice(0,-1).map((b,i)=>`<div class="line"><span>${b[0]} → ${B[i+1][0]}<small>${(N[i].length?N[i].map(n=>P[n][0]):['Saju patterns, Taegeuk Il Jang']).join(', ')}</small></span>${i<S.belt?'Done':i==S.belt?'In progress':''}</div>`).join('')}</div>
 <div class="card"><h2>Backup</h2><p class="sub">Your log lives only on this device.</p>${btn('export','Save a backup','','')} <label class="btn">Restore<input id="imp" type="file" accept=".json" hidden></label></div>`},

Session(){const n=live.items.reduce((a,t)=>a+t.sets.filter(s=>s.done).length,0);
 return head('<span id="clock"></span>',x(live.name),`${n} sets and run-throughs done`)+`<p>${btn('guide','Guided mode')} </p><p class="chips">Rest ${[30,60,90,120,180].map(s=>btn('rsset',s+'s',s,S.rest==s?'on':'')).join('')}</p>`+
 live.items.map((t,i)=>{const k=type(t.n),run=k=='run',u=ulabel(k),p=last(t.n);return `<div class="card"><h3>${x(t.n)}</h3><table><tr><th>${run?'Run-through':'Set'}</th>${run?'':`<th>Last time</th><th>${u}</th>`}<th>Done</th></tr>${t.sets.map((s,j)=>`<tr class="${s.done?'done':''}"><td>${j+1}</td>${run?'':`<td>${p?.[j]?.reps||'–'}</td><td><input type="number" min="0" data-w="${i},${j},reps" value="${x(s.reps)}" aria-label="${u}"></td>`}<td>${btn('set','✓',i+','+j,s.done?'p':'')}</td></tr>`).join('')}</table>${btn('more',run?'+ Add run-through':'+ Add set',i,'')}</div>`}).join('')+
 picker()+`${btn('fin','Finish and save')} ${btn('quit','Discard','','')}`},

Guide(){const n=nextSet(),all=live.items.flatMap(t=>t.sets),done=all.filter(s=>s.done).length;
 if(!n)return head('Guided mode','All done',`${done} of ${all.length} complete.`)+btn('fin','Finish and save')+' '+btn('tab','Back to list','Session','');
 const [i,j]=n,t=live.items[i],k=type(t.n),tg=t.sets[j].reps,nx=live.items[nextSet(i,j)?.[0]]?.n,info=T.find(a=>a[0]==t.n)?.[3]||P.find(a=>a[0]==t.n)?.[2]||'';
 return head(`Set ${j+1} of ${t.sets.length}`,x(t.n),k=='run'?'Run it once, start to finish.':`Target: ${tg} ${unit(k)}`)+`<progress max="${all.length}" value="${done}"></progress><div class="card"><p>${x(info)}</p><p>${btn('did','✓ Set done')} ${k=='secs'?btn('hold','Start '+tg+'s timer',tg,''):''}</p></div>${nx?`<p class="sub">Next up: ${x(nx)}</p>`:''}<p>${btn('tab','Back to list','Session','')}</p>`}};


/* ---------- sessions and timers ---------- */
function start(name,items){live={name,start:Date.now(),items:items.map(t=>{const p=last(t.n);return{n:t.n,sets:Array.from({length:t.s},(_,k)=>({reps:p?.[k]?.reps||t.r,done:false}))}})};view='Session';scrollTo(0,0)}
function nextSet(fi=-1,fj=-1){for(const[i,t]of live.items.entries()){const j=t.sets.findIndex((s,k)=>!s.done&&!(i==fi&&k==fj));if(j>=0)return[i,j]}}
function clock(){const c=$('clock');if(c&&live){const s=Math.floor((Date.now()-live.start)/1000);c.textContent='Training · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}}
function rest(n,label='Rest'){clearInterval(timer);tlabel=label;const el=$('rest'),end=Date.now()+n*1000;
 const tick=()=>{const l=Math.ceil((end-Date.now())/1000);el.hidden=l<=0;if(l<=0){clearInterval(timer);if(n)navigator.vibrate?.(300)}else el.firstElementChild.textContent=tlabel+' '+l+'s'};tick();if(n)timer=setInterval(tick,250)}

function draw(){try{localStorage.setItem('dojang-live',JSON.stringify(live))}catch(e){}
 $('nav').innerHTML='<div class="logo"><svg viewBox="0 0 100 100" width="46" height="46" aria-hidden="true" style="background:#ecf1fa;border-radius:10px;vertical-align:middle" fill="#222b45"><path d="M33 22 L40 22 L41 27 L32 27Z"/><path d="M32 25 L42 26 L50 31 L53 52 L52 61 L37 61 L36 46 L28 32Z"/><path d="M44 47 L63 37 L80 25 L85 32 L68 47 L51 61Z"/><path d="M80 26 L88 20 L93 15 L95 18 L91 27 L84 31Z"/><path d="M37 56 L52 59 L48 74 L47 88 L40 89 L39 73Z"/><path d="M41 87 L46 87 L48 93 L33 95 L32 93 L40 91Z"/><path d="M33 26 L23 35 L19 47 L33 52 L35 46 L27 43 L36 34Z"/><path d="M44 27 L53 36 L59 29 L58 21 L65 20 L66 30 L55 45 L43 37Z"/><path d="M39 57 L33 68 L37 70 L43 59Z"/><ellipse cx="36.5" cy="16.5" rx="7" ry="7.5"/><path d="M37 53L53 52" stroke="#ecf1fa" stroke-width="1.2"/></svg> DOJANG</div>'+['Today','Patterns','Techniques','Routines','History','Profile',...(live?['Session']:[])].map(v=>btn('tab',v,v,v==view||(v=='Session'&&view=='Guide')?'on':'')).join('');
 $('app').innerHTML=views[view]();clock()}

/* ---------- actions ---------- */
const A={
 tab:v=>{view=v;scrollTo(0,0)}, open:v=>{item=v;view='Item';scrollTo(0,0)}, cat:v=>{cat=v},
 vsave(){const u=$('vu').value.trim();if(u&&!u.startsWith('https://')){$('msg').textContent='The link must start with https://';return false}S.vid[item]=u;save()},
 newr(){const n=$('rn').value.trim();if(!n){$('rn').focus();return false}editing=S.routines.push({name:n,items:[]})-1;save()},
 tpl(v){const[n,it]=TPL[v];editing=S.routines.push({name:n,items:it.map(([n,s,r])=>({n,s,r}))})-1;save()},
 edit:v=>{editing=+v},
 dup(){const r=S.routines[editing];editing=S.routines.push(JSON.parse(JSON.stringify({...r,name:r.name+' copy'})))-1;save()},
 ctype:v=>{ctype=v}, pcat:v=>{pcat=v},
 cust(){const n=$('cu').value.trim();if(!n)return false;if(!S.custom.includes(n))S.custom.push(n);S.ctype[n]=ctype;A.pickadd(n)},
 pickadd(v){const k=type(v);if(view=='Session'&&live)live.items.push({n:v,sets:[{reps:dflt(k),done:false}]});else{S.routines[editing].items.push({n:v,s:3,r:dflt(k)});save()}},
 rsset:v=>{S.rest=+v;save()}, lvset(v){const[i,j]=v.split(',').map(Number);S.lv[i]=j;save()},
 rm:v=>{S.routines[editing].items.splice(+v,1);save()},
 mv(v){const[i,d]=v.split(',').map(Number),a=S.routines[editing].items;if(i+d<0||i+d>=a.length)return false;[a[i],a[i+d]]=[a[i+d],a[i]];save()},
 del(v,b){if(b.textContent!='Tap again to delete'){b.textContent='Tap again to delete';return false}S.routines.splice(editing,1);editing=0;save()},
 go(v){const g=S.routines[+v];if(!g.items.length)editing=+v,view='Routines';else start(g.name,g.items)},
 blank:()=>start('Free session',[]),
 set(v){const[i,j]=v.split(',').map(Number),t=live.items[i].sets[j];t.done=!t.done;if(t.done)rest(S.rest)},
 more(v){const l=live.items[+v].sets;l.push({...l[l.length-1],done:false})},
 guide(){if(!live)return false;view='Guide'},
 did(){const[i,j]=nextSet();live.items[i].sets[j].done=true;rest(S.rest)},
 hold(v){rest(+v,'Hold');return false}, skip(){rest(0);return false},
 fin(){const items=live.items.map(t=>({n:t.n,sets:t.sets.filter(s=>s.done)})).filter(t=>t.sets.length);if(!items.length){$('msg').textContent='Tick at least one set first.';return false}
  S.history.unshift({name:live.name,t:Date.now(),min:Math.max(1,Math.round((Date.now()-live.start)/6e4)),sets:items.reduce((n,t)=>n+t.sets.length,0),items});S.history=S.history.slice(0,300);S.total=total()+(S.history.length>=300?1:0);live=null;view='History';rest(0);save()},
 quit(){live=null;view='Today';rest(0)},
 prof(){Object.assign(S,{name:$('nm').value.trim(),club:$('cl').value.trim(),since:$('sn').value,grading:$('gd').value,belt:+$('bt').value});save()},
 export(){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l.download='dojang-backup.json';l.click();return false}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]'),f=b&&A[b.dataset.a];if(!f||f(b.dataset.v,b)===false)return;$('msg').textContent='';draw()});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='q'||t.id=='pq'){document.querySelectorAll(t.id=='q'?'.tile':'.pool button').forEach(c=>c.hidden=!c.dataset.s.includes(t.value.toLowerCase()))}
 else if(t.dataset.w&&live){const[i,j,k]=t.dataset.w.split(',');live.items[i].sets[j][k]=t.value;try{localStorage.setItem('dojang-live',JSON.stringify(live))}catch(e){}}});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
 if(d.ri){const[j,k]=d.ri.split(',');S.routines[editing].items[j][k]=clamp(t.value,1,k=='s'?20:999);save()}
 else if(t.id=='rname'){S.routines[editing].name=t.value.trim()||'Routine';save();draw()}
 else if(t.id=='note'){S.notes[item]=t.value;save()}
 else if(t.id=='imp'){try{const j=JSON.parse(await t.files[0].text());if(!Array.isArray(j.history)||!Array.isArray(j.routines))throw 0;Object.assign(S,j);save();draw()}catch{$('msg').textContent='That is not a Dojang backup.'}}});
setInterval(clock,1000);

/* ---------- startup ---------- */
(async()=>{try{
 // the claude.ai copy saves to your account; the installed app saves on the phone
 const db=window.claude&&await claude.use('db'),user=window.claude&&await claude.use('user'),id=db&&user&&await user.id();
 if(id){ref=db.doc('data/users/'+id+'/state');const s=await ref.get();if(s.exists)Object.assign(S,JSON.parse(JSON.stringify(s.data())))}
 else Object.assign(S,JSON.parse(localStorage.getItem('dojang'))||{});
 live=JSON.parse(localStorage.getItem('dojang-live'));if(live&&!live.items.every(t=>t.sets))live=null;
}catch(e){if(ref){ok=false;$('msg').textContent='Could not load your log, so changes will not be saved. Reload to retry.'}}
if(S.notes?.['Il Jang']){S.notes['Taegeuk Il Jang']=S.notes['Il Jang'];delete S.notes['Il Jang']}
S.notes=S.notes||{};S.ctype=S.ctype||{};
draw();if(!window.claude&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')})();
