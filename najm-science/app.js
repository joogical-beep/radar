{
const $=id=>document.getElementById(id), S=DATA.S, V=DATA.V;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const mk=s=>esc(s).replace(/\*(.+?)\*/g,'<mark>$1</mark>');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ALL=S.flatMap((s,si)=>s.Q.map((q,qi)=>({...q,si,qi,id:si+'_'+qi})));
const of=si=>ALL.filter(q=>q.si===si);

/* ---------- progress: levels 0 dark, 1 started, 2 bright, 3 gold ---------- */
const KEY='najm-science-1';
let P={v:{},m:{},lab:{},quiet:0,t:0};
const good=d=>d&&typeof d==='object'&&d.v&&typeof d.v==='object';
try{const d=JSON.parse(localStorage.getItem(KEY));if(good(d))P={...P,...d}}catch(e){}
const lvl=q=>P.v[q.id]|0;
function save(){
  P.t=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}
}
/* ---------- voice: one audio element, clips cut out of one file per part ---------- */
const au=new Audio(); let token=0,unlocked=0; const packs={},urls={};
const load=n=>packs[n]||(packs[n]=fetch('voice/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete packs[n];return null}));
async function clip(n,k){
  const u=n+k; if(urls[u])return urls[u];
  const b=await load(n),x=V[n]&&V[n][k]; if(!b||!x)return null;
  return urls[u]=URL.createObjectURL(new Blob([b.slice(x[0],x[0]+x[1])],{type:'audio/mpeg'}));
}
document.addEventListener('click',()=>{ if(unlocked)return; unlocked=1;
  const w=new Uint8Array(844).fill(128);w.set([82,73,70,70,68,3,0,0,87,65,86,69,102,109,116,32,16,0,0,0,1,0,1,0,64,31,0,0,64,31,0,0,1,0,8,0,100,97,116,97,32,3,0,0]);
  au.src=URL.createObjectURL(new Blob([w],{type:'audio/wav'}));au.play().catch(()=>{});
},true);
const hush=()=>{token++;try{au.pause()}catch(e){}};
/* list of [pack, key, onStart]; resolves true if it ran to the end */
async function say(list){
  hush(); const me=token;
  for(const [n,k,cb] of list){
    if(P.quiet){if(cb)cb();continue}
    const u=await clip(n,k); if(me!==token)return false;
    if(cb)cb(); if(!u)continue;
    au.src=u;
    await new Promise(r=>{let t=setTimeout(r,16000);const f=()=>{clearTimeout(t);r()};au.onended=au.onerror=au.onpause=f;au.play().catch(f)});
    if(me!==token)return false;
    await wait(160); if(me!==token)return false;
  }
  return true;
}

/* ---------- drawings ---------- */
const star=(x,y,r,c='')=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;p+=(x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1)+' '}return`<polygon class="${c}" points="${p}"/>`};
function sky(si){
  const s=S[si],L=of(si).map(lvl),n=s.p.length;
  return`<svg viewBox="-4 -4 108 108" aria-hidden="true">`+s.p.map((a,i)=>{const b=s.p[(i+1)%n];return`<line class="line ${L[i]>1&&L[(i+1)%n]>1?'on':''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`}).join('')+s.p.map((a,i)=>star(a[0],a[1],[4,5,6.5,8][L[i]],'s'+L[i])).join('')+'</svg>';
}
const wave=(amp,len,x0=80,x1=300,y=100)=>{let d='';for(let x=x0;x<=x1;x+=3)d+=(d?'L':'M')+x+' '+(y+amp*Math.sin((x-x0)/len*6.283)).toFixed(1);return`<path d="${d}" fill="none" stroke="#ff6a4d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`};
const box=(h,bg='#fff')=>`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet"><rect x="-600" y="-400" width="1520" height="1000" fill="${bg}"/>${h}</svg>`;
const horn='<path d="M16 84h20l30-28v88L36 116H16Z" fill="#0b2a30"/>';
const straw=(long)=>`<rect x="40" y="86" width="${long?240:90}" height="28" rx="6" fill="#ffc524"/><path d="M${long?'90 86h20v28H90ZM150 86h20v28h-20ZM210 86h20v28h-20Z':'70 86h16v28H70Z'}" fill="#ff6a4d"/>`;
const bat=(x,y)=>`<g transform="translate(${x} ${y})" fill="#4b3a63"><path d="M0-8Q-22-34-58-22Q-46-12-50 8Q-36-2-28 12Q-16 0-8 14H8Q16 0 28 12Q36-2 50 8Q46-12 58-22Q22-34 0-8Z"/><circle r="15" cy="-4"/><path d="M-12-12L-10-30L-1-17ZM12-12L10-30L1-17Z"/><circle cx="-5" cy="-6" r="3" fill="#fff"/><circle cx="5" cy="-6" r="3" fill="#fff"/></g>`;
const drum=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-44-14V30Q0 54 44 30V-14Z" fill="#d8322a"/><path d="M-44-6L-22 40L0-2L22 40L44-6" fill="none" stroke="#fff3c4" stroke-width="5"/><ellipse cy="-14" rx="44" ry="15" fill="#fff3c4" stroke="#0b2a30" stroke-width="4"/></g>`;
const earth=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/40})"><circle r="40" fill="#2f7de0"/><path d="M-30-16Q-10-40 6-26Q16-14 2-6Q-2 8-14 6Q-28 2-30-16ZM8 6Q26-4 34 8Q28 30 12 32Q2 20 8 6Z" fill="#4db86a"/></g>`;
const ICON={
 '~loud':()=>box(horn+wave(52,44)),'~soft':()=>box(horn+wave(9,44)),'~high':()=>box(horn+wave(34,20)),
 '~short':()=>box(straw(0)),'~long':()=>box(straw(1)),
 '~echo':()=>box('<rect x="270" y="-100" width="250" height="400" fill="#8a6a4f"/><path d="M60 78H252M252 78l-16-12M252 78l-16 12M252 124H66M66 124l16-12M66 124l16 12" fill="none" stroke="#ff6a4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
};
const WIDE=/^(spin24|sunrise|sunset|phases|tele|spin|noon|fullmoon|morning|scope|class|reflect|read|flash|ambul|mirror|stage|exit|beach|snow|spring|fall|globe|football|wintersun|garden|leaves|window|farnear)$/;
const pic=i=>`<div class="pic ${WIDE.test(i)?'wide':''}">${ICON[i]?ICON[i]():`<img src="${PICS[i]}" alt="">`}</div>`;

/* ---------- experiments ---------- */
const LAB={
 wave:s=>box(horn+(s<0?'':wave([56,9,30,30][s],[44,44,16,80][s]))),
 straw:s=>box(s<0?`<g transform="translate(0 -40)">${straw(0)}</g><g transform="translate(0 40)">${straw(1)}</g>`:`<g class="shake">${straw(s)}</g><g transform="translate(0 50)">${wave(18,s?80:20,40,280)}</g>`),
 near:s=>box(`<path d="M-200 150H520V300H-200Z" fill="#7fd88a"/><circle cx="52" cy="84" r="32" fill="#f2b98f"/><path d="M18 80Q18 44 54 46T86 74Q60 64 50 76T18 80Z" fill="#4a2a18"/><path d="M26 160Q26 116 52 116T78 160Z" fill="#2f7de0"/><path d="M78 78q12-2 11 10t-11 10" fill="#f2b98f"/>`+(s===1?drum(285,120,.45)+wave(4,20,112,250,92):drum(200,116,1)+(s===0?wave(28,24,100,150,92):'')),'#cfeeff'),
 echo:s=>box('<rect x="278" y="-100" width="250" height="400" fill="#3d5a5c"/>'+bat(66,100)+`<g transform="translate(262 100)" fill="#ffc524"><ellipse cx="-9" cy="-7" rx="11" ry="8"/><ellipse cx="9" cy="-7" rx="11" ry="8"/><ellipse cy="2" rx="4" ry="11" fill="#fff3c4"/></g>`+(s<0?'':'<path d="M132 76H236M236 76l-14-11M236 76l-14 11M236 126H132M132 126l14-11M132 126l14 11" fill="none" stroke="#ff8a66" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" class="shake"/>'),'#06343a'),
 sand:s=>{let g='';for(let i=0;i<46;i++){const x=92+(i*37%136),j=s===1?(i*53%62):s===0?(i*53%12):(i*53%5);g+=`<circle cx="${x}" cy="${92-j}" r="4" fill="#d79a3c"/>`}return box(`<path d="M80 100L94 184H226L240 100Z" fill="#bfe3f2"/><path d="M72 98H248" stroke="#2f7de0" stroke-width="8" stroke-linecap="round"/><g class="${s===1?'shake':''}">${g}</g>${s<0?'':wave(s?34:7,22,4,62,70)+wave(s?34:7,22,258,316,70)}`)},
 glass:s=>box(star(160,100,74).replace('class=""','fill="#ffc524"')+(s<0?'':`<rect x="60" y="10" width="200" height="180" rx="8" fill="${['#8a5a33','#e8f4f7ee','#d5f1ff44'][s]}" stroke="#5b3a20" stroke-width="10"/>${s===0?'<path d="M110 14V186M160 14V186M210 14V186" stroke="#5b3a20" stroke-width="4"/>':s===2?'<path d="M84 60L124 24M84 90L150 30" stroke="#fff" stroke-width="7" stroke-linecap="round"/>':''}`),'#9fdcff'),
 apple:s=>box(`<path d="M-200 168H520V300H-200Z" fill="#4db86a"/><rect x="36" y="20" width="26" height="160" fill="#8a5a33"/><circle cx="60" cy="24" r="58" fill="#2f9a56"/><circle cx="120" cy="10" r="44" fill="#2f9a56"/><g class="mv" style="transform:translate(200px,${s<0?50:150}px)"><circle r="22" fill="#e23c30"/><path d="M0-20Q2-32 12-34" stroke="#5b3a20" stroke-width="5" fill="none"/></g>${s<0?'':'<path d="M260 46V130M260 130l-15-17M260 130l15-17" stroke="#0b2a30" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}`,'#cfeeff'),
 day:s=>{s=s<0?1:s;return box((s===3?[30,80,140,200,260,300].map((x,i)=>star(x,30+i*31%70,7,'s2')).join(''):'')+`<g class="mv" style="transform:translate(${[272,160,48,48][s]}px,${[128,44,128,260][s]}px)"><circle r="31" fill="${s===2?'#ff6a4d':'#ffc524'}"/></g><path d="M-200 150Q160 118 520 150V300H-200Z" fill="${s===3?'#03232a':'#4db86a'}"/><text x="292" y="188" text-anchor="middle" font-size="17" font-weight="700" fill="${s===3?'#fff':'#0b2a30'}">East</text><text x="30" y="188" text-anchor="middle" font-size="17" font-weight="700" fill="${s===3?'#fff':'#0b2a30'}">West</text>`,['#ffd9a0','#9fdcff','#ffad8a','#06343a'][s])}
};
function labView(lab,s){
  if(LAB[lab.k])return`<div class="pic">${LAB[lab.k](s)}</div>`;
  const im=pic(lab.pics[Math.max(0,s)]);
  if(lab.k!=='season')return im;
  const w=[60,92,46,24][Math.max(0,s)];
  return im+`<div style="background:#06343a;border-radius:16px;overflow:hidden;color:#fff;font-weight:700;display:flex"><span class="mv" style="width:${w}%;background:#ffc524;color:#0b2a30;padding:10px 0;text-align:center">Day</span><span style="flex:1;padding:10px 0;text-align:center">${w>80?'':'Night'}</span></div>`;
}

/* ---------- home ---------- */
const sum=(a,n)=>a.filter(q=>lvl(q)>=n).length;
function home(){
  hush();run=null;$('play').hidden=true;$('home').hidden=false;document.body.style.overflow='';
  const g=sum(ALL,3),next=S.findIndex((s,i)=>sum(of(i),2)<s.Q.length);
  $('gold').innerHTML=`<svg viewBox="0 0 24 24" fill="#0b2a30">${star(12,13,11)}</svg>${g} of ${ALL.length}`;
  const n=$('now');
  if(next>=0){const left=S[next].Q.length-sum(of(next),2);
    n.innerHTML=sky(next)+`<h2>${esc(S[next].n)}</h2><p>${left} stars to light</p><button class="cta" id="go">Play</button>`;$('go').onclick=()=>start(next)}
  else if(g<ALL.length){n.innerHTML=sky(8)+`<h2>Every star is bright!</h2><p>${ALL.length-g} stars to turn gold</p><button class="cta" id="go">Start the test</button>`;$('go').onclick=exam}
  else{n.innerHTML=sky(8)+`<h2>All gold. You are ready!</h2><p>Every question, learned and tested</p><button class="cta" id="go">Test me again</button>`;$('go').onclick=exam}
  $('map').innerHTML=S.map((s,i)=>`<button data-i="${i}">${sky(i)}<b>${esc(s.n)}</b><small>${sum(of(i),2)} of ${s.Q.length} bright</small></button>`).join('');
  const k=ALL.filter(q=>P.m[q.id]).length;
  $('fix').hidden=!k;$('fix').textContent=`Fix my ${k} missed ${k===1?'star':'stars'}`;
  $('voice').textContent=P.quiet?'Turn voice on':'Turn voice off';
}
$('map').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.i)};
$('exam').onclick=()=>exam();
$('fix').onclick=()=>fix(ALL.filter(q=>P.m[q.id]));
$('voice').onclick=()=>{P.quiet=P.quiet?0:1;save();home()};
$('reset').onclick=()=>{$('ask').hidden=false;$('nope').focus()};
$('nope').onclick=()=>$('ask').hidden=true;
$('yes').onclick=()=>{P={v:{},m:{},lab:{},quiet:P.quiet,t:0};save();$('ask').hidden=true;home();scrollTo(0,0)};
$('quit').onclick=home;

/* ---------- a session is a queue of steps ---------- */
let run=null,replay=()=>{};
$('again').onclick=()=>replay();
function open(cls,qs,steps){
  run={qs,steps,cls,last:null};$('home').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';
  load('c');next();
}
const ask=q=>({k:'ask',q}),card=q=>({k:'card',q});
function start(si){
  load('s'+si);
  const qs=of(si),steps=[{k:'lab',si}],half=Math.ceil(qs.length/2);
  const fresh=qs.some(q=>lvl(q)<1);
  if(fresh)[qs.slice(0,half),qs.slice(half)].forEach((c,i)=>{const n=c.filter(q=>lvl(q)<1);if(!n.length)return;
    if(i&&steps.length>1)steps.push({k:'say',t:'Well done!',v:'half'});
    steps.push(...n.map(card),...shuf(n).map(ask))});
  steps.push({k:'say',t:'Star challenge!',v:'mix'});
  const mix=qs.filter(q=>lvl(q)<2);steps.push(...shuf(mix.length?mix:qs).map(ask),{k:'end',si});
  open(S[si].c,qs,steps);
}
function fix(qs){qs.forEach(q=>load('s'+q.si));open('sound',qs,[...qs.map(card),...shuf(qs).map(ask),{k:'fixed'}])}
function exam(){
  const order=shuf(ALL).sort((a,b)=>({2:0,1:1,0:2,3:3})[lvl(a)]-({2:0,1:1,0:2,3:3})[lvl(b)]);
  const seen=new Set(),pick=[];
  for(const q of order){const k=q.q.toLowerCase();if(seen.has(k))continue;seen.add(k);pick.push(q);if(pick.length===20)break}
  const qs=shuf(pick);new Set(qs.map(q=>q.si)).forEach(i=>load('s'+i));
  open('exam',qs,[{k:'say',t:'The big test',v:'exam'},...qs.map(q=>({k:'test',q})),{k:'score'}]);run.res=[];
}
function dots(){
  $('dots').innerHTML=run.res?run.qs.map((q,i)=>`<i class="${i<run.res.length?'d2':''}"></i>`).join(''):run.qs.map(q=>`<i class="d${Math.min(2,lvl(q))}"></i>`).join('');
}
function next(){
  if(!run)return;hush();
  let st=run.steps.shift();
  if(st&&(st.k==='end'||st.k==='fixed')){const low=run.qs.filter(q=>lvl(q)<2);if(low.length){run.steps.unshift(...shuf(low).map(ask),st);st=run.steps.shift()}}
  if(!st)return home();
  $('play').className=st.q&&run.cls!=='exam'?S[st.q.si].c:run.cls;
  $('play').scrollTop=0;dots();$('stage').className='';
  SHOW[st.k](st);
}
const goBtn=(t='Next')=>`<button class="go" id="nx">${t}</button>`;
function fly(){const d=document.createElement('div');d.className='fly';d.innerHTML=`<svg viewBox="0 0 24 24" fill="#fff3c4" stroke="#0b2a30" stroke-width="1" stroke-linejoin="round">${star(12,13,11)}</svg>`;$('play').append(d);setTimeout(()=>d.remove(),1050)}
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l6 6L20 6"/></svg>',CROSS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const choices=q=>q.o?shuf(q.o.map((t,i)=>({t,i}))):[{t:'True',i:1},{t:'False',i:0}];
const optHtml=(q,c)=>`<div class="opts ${q.o?'':'tf'}">${c.map(o=>`<button data-i="${o.i}">${q.o?'':o.i?TICK:CROSS}${esc(o.t)}</button>`).join('')}</div>`;

const SHOW={
 lab({si}){
  const lab=S[si].lab,G=$('stage'),used=new Set();
  const draw=s=>{$('lb').innerHTML=labView(lab,s)};
  G.innerHTML=`<h2>${esc(lab.h)}</h2><div id="lb" style="display:grid;gap:12px"></div><div class="row">${lab.b.map((b,i)=>`<button data-i="${i}">${esc(b[0])}</button>`).join('')}</div><h2 id="cap" style="font-size:20px;min-height:52px" aria-live="polite"></h2>${goBtn(P.lab[si]?'Next':'Skip')}`;
  draw(-1);
  G.querySelector('.row').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;used.add(i);
    G.querySelectorAll('.row button').forEach(x=>x.classList.toggle('on',x===b));
    if(lab.k==='apple'){draw(-1);requestAnimationFrame(()=>requestAnimationFrame(()=>{if($('lb')){const a=$('lb').querySelector('.mv');a.style.transform='translate(200px,150px)'}}))}
    else if(lab.k==='day'&&$('lb').querySelector('.mv')){draw(i)}
    else draw(i);
    $('cap').textContent=lab.b[i][1];replay=()=>say([['s'+si,'b'+i]]);replay();
    if(used.size===lab.b.length){$('nx').textContent='Next';P.lab[si]=1;save()}};
  $('nx').onclick=next;replay=()=>{};
  if(!P.hi){P.hi=1;save();say([['c','hi']])}
 },
 card({q}){
  $('stage').innerHTML=pic(q.i)+`<h2>${mk(q.t)}</h2>${goBtn('I know it')}`;
  $('nx').onclick=next;replay=()=>say([['s'+q.si,'t'+q.qi]]);replay();
 },
 say({t,v}){
  $('stage').innerHTML=`<svg viewBox="0 0 24 24" style="width:150px;align-self:center" fill="#fff" stroke="#0b2a30" stroke-width=".8" stroke-linejoin="round">${star(12,13,11)}</svg><h2 class="big" style="font-size:40px">${t}</h2>${goBtn('Go')}`;
  $('nx').onclick=next;replay=()=>say([['c',v]]);replay();
 },
 ask({q}){
  const c=choices(q),G=$('stage'),p='s'+q.si;let state=0;
  G.innerHTML=pic(q.i)+`<h2>${esc(q.q)}</h2>${optHtml(q,c)}<div id="msg" class="big" aria-live="polite"></div>`;
  const B=[...G.querySelectorAll('.opts button')],by=i=>B.find(b=>+b.dataset.i===i);
  const hi=b=>{B.forEach(x=>x.classList.remove('say'));if(b)b.classList.add('say')};
  replay=()=>state?say([[p,'t'+q.qi]]):say([[p,'q'+q.qi],...(q.o?c.map(o=>[p,`o${q.qi}_${o.i}`,()=>hi(by(o.i))]):[['c','tf']])]).then(()=>hi());
  replay();
  const finish=()=>{const b=document.createElement('button');b.className='go';b.textContent='Next';b.onclick=next;G.append(b);b.scrollIntoView({block:'nearest'});return b};
  G.querySelector('.opts').onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,me=run;
    if(state===0){
      hi();
      if(i===q.a){state=2;b.classList.add('ok');B.forEach(x=>{if(x!==b)x.classList.add('no')});
        P.v[q.id]=Math.max(lvl(q),Math.min(2,lvl(q)+1));if(lvl(q)>1)delete P.m[q.id];save();dots();fly();
        G.querySelector('h2').innerHTML=mk(q.t);$('msg').textContent='Yes!';const nb=finish();
        const ok=await say([['c','y'+(Math.random()*5|0)],[p,'t'+q.qi]]);
        if(ok&&!P.quiet&&run===me&&nb.isConnected)next();
      }else{state=1;P.v[q.id]=0;P.m[q.id]=1;save();dots();
        b.classList.add('no');G.querySelector('h2').innerHTML=mk(q.t);$('msg').textContent='Tap the right answer';
        me.steps.splice(Math.min(3,me.steps.findIndex(s=>s.k!=='ask')<0?3:me.steps.findIndex(s=>s.k!=='ask')),0,ask(q));
        by(q.a).classList.add('pulse');
        say([['c','no'],[p,'t'+q.qi],['c','tap']]);
      }
    }else if(state===1&&i===q.a){state=2;b.classList.remove('pulse');b.classList.add('ok');$('msg').textContent='';finish();say([[p,'t'+q.qi]])}
  };
 },
 test({q}){
  const c=choices(q),G=$('stage');
  G.innerHTML=pic(q.i)+`<h2>${esc(q.q)}</h2>${optHtml(q,c)}`;
  replay=()=>say([['s'+q.si,'q'+q.qi],...(q.o?c.map(o=>['s'+q.si,`o${q.qi}_${o.i}`]):[])]);
  let done=0;
  G.querySelector('.opts').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;done=1;
    const ok=+b.dataset.i===q.a;run.res.push({q,ok});
    if(ok)P.v[q.id]=lvl(q)>=2?3:Math.max(2,lvl(q));else{P.v[q.id]=1;P.m[q.id]=1}
    if(ok&&P.m[q.id])delete P.m[q.id];
    save();b.classList.add('say');hush();setTimeout(next,350)};
 },
 score(){
  const r=run.res,w=r.filter(x=>!x.ok).map(x=>x.q),G=$('stage');$('play').classList.add('night');replay=()=>{};
  G.innerHTML=`<div class="big score">${r.length-w.length} of ${r.length}</div>`+(w.length?`<h2>Look at these again</h2><ul style="color:#0b2a30">${w.map(q=>`<li>${esc(q.t.replace(/\*/g,''))}</li>`).join('')}</ul>${goBtn('Fix them now')}`:`<h2>Every answer was right!</h2>${goBtn('Back to the sky')}`);
  say([['c',w.length?'fix':'perfect']]);$('nx').onclick=w.length?()=>fix(w):home;
 },
 end({si}){
  $('play').classList.add('night');$('stage').className='end';
  $('stage').innerHTML=sky(si)+`<h2 class="big" style="font-size:36px">${esc(S[si].n)}</h2><h2>Your constellation is shining!</h2>${goBtn('Back to the sky')}`;
  replay=()=>say([['c','done']]);replay();$('nx').onclick=()=>{home();scrollTo(0,0)};
 },
 fixed(){SHOW.say({t:'All fixed!',v:'done'});$('nx').textContent='Back to the sky';$('nx').onclick=home}
};
home();load('c');
}
