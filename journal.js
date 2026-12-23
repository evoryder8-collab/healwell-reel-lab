'use strict';
const $ = s => document.querySelector(s);
const esc = x => String(x).replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const num = (n,digits=0,end='') => n==null ? '—' : n.toLocaleString('en-US',{maximumFractionDigits:digits})+end;
const date = (d, time=false) => !d ? 'Unavailable' : new Date(d).toLocaleString('en-GB',{timeZone:'Europe/Zurich',day:'numeric', month:'short',...(time?{hour:'2-digit',minute:'2-digit'}:{year:'numeric'})});
const pad = i => String(i).padStart(2,'0');
const paths={
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  close:'M6 6l12 12M6 18 18 6',chevron:'m6 9 6 6 6-6',arrow:'M4 12h16m-6-6 6 6-6 6',
  right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5',
  reel:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4ZM3 9h18M7 3l4 6m2-6 4 6m-7 3v6l5-3Z',
  award:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v6m-5 1h10',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14'
};
const icon=(id,size=17)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
function silk(){
  let art='<defs><linearGradient id="jade"><stop stop-color="#2ea686"/><stop offset=".6" stop-color="#78e6c0"/><stop offset="1" stop-color="#38bca8"/></linearGradient><linearGradient id="wheat"><stop stop-color="#b28c4a"/><stop offset=".6" stop-color="#fee5a4"/><stop offset="1" stop-color="#ebce8e"/></linearGradient></defs>';
  for(let i=0;i<=74;i++){
    const t=i/74,s=Math.sin(t*Math.PI), curve=(d,c,o)=>'<path d="'+d+'" stroke="url(#'+c+')" opacity="'+o+'" fill="none" stroke-width=".85"/>';
    art+=curve('M-10 '+(310-65*t)+' C220 '+(320-180*t)+' 320 '+(-60+420*t)+' 543 '+(124+41*s+62*t)+' S770 '+(230-460*t)+' 920 '+(25+156*t),'jade',.34+.23*s);
    art+=curve('M-20 '+(320+60*t)+' C320 '+(365-125*t)+' 368 '+(100+190*t)+' 555 '+(80+138*t)+' S750 '+(166-240*t)+' 908 '+(-50+170*t),'wheat',.32+t*.49);
  }
  $('#silk').innerHTML=art;
}
silk();
const grades={editorial:'Editorial pick',archived:'Archived early',open:'In trial',shared:'On main feed',missed:'Below target',grace:'Grace period',early:'Early win',standard:'Standard win',fast_track:'Fast Track',late_recovery:'Late recovery'};
const result=r=>grades[r.tier||r.decision]||'Pending';
const inTrial=r=>!r.shared && (['open','grace'].includes(r.decision)||r.awaitingCurve);
const dialog=$('#dialog');
function show(heading,title,body){
  $('#detail').innerHTML='<div class="eyebrow">'+esc(heading)+'</div><h2 id="topic">'+esc(title)+'</h2>'+body;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus();
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}};
function readings(entries){
  return '<div class="readings">'+entries.map(([key,val])=>'<div>'+key+'<b>'+esc(val)+'</b></div>').join('')+'</div>';
}
function age(s){
  if(s==null)return 'unknown';
  return Math.floor(s/3600)+'h '+pad(Math.floor(s%3600/60))+'m '+pad(Math.floor(s%60))+'s';
}
function nativeResults(r){
  if(!r.retentionApprox)return '';
  return '<h3>Instagram trial · '+date(r.trialAt,true)+'</h3>'+
    '<p>Archived before the 24 hour check. The final outcome is unknown.</p>'+
    readings([['Viewers',num(r.viewers)],['Follows',num(r.follows)],['Average watch',num(r.nativeWatch,1,'s')],['Skip rate',num(r.skipPct,1,'%')],['Likes',num(r.likes)],['Saves',num(r.nativeSaves)],['Comments',num(r.comments)],['Reposts',num(r.reposts)],['Shares',num(r.nativeShares)],['Share rate',num(r.sharePct,1,'%')]])+
    '<h3>Where views came from</h3><p>Reels tab '+num(r.reelsPct,1,'%')+' · Explore '+num(r.explorePct,1,'%')+(r.profilePct==null?'':' · Profile '+num(r.profilePct,1,'%'))+'</p>'+
    '<p>Instagram hid the share count. The earlier Metricool reading below uses its own reporting window.</p>';
}
function showReel(r){
  const rate=n=>n==null||!r.reach?'—':num(n*1000/r.reach,2);
  const snapshot=t=>t ? date(t,true)+' · '+age((Date.parse(t)-Date.parse(r.published))/1000) : 'Unavailable';
  show(r.id+'  /  '+result(r),r.title,
    thumb(r,'poster')+'<p>'+date(r.published,true)+' Zurich · '+num(r.seconds,1,'s')+' · '+esc(r.opening)+' · '+esc(r.audio)+'</p>'+
    (r.winViews!=null?'<p>Confirmed at '+num(r.winViews)+' trial views after '+age(r.winSeconds)+'.</p>':'')+
    (r.shared?'<p>Shared to the main feed. Later counts can include both audiences.'+(r.tier?'':' No qualifying trial count was verified.')+'</p>':'')+
    readings([['Trial views',num(r.trialViews)],['Latest views',num(r.views)]])+
    (r.awaitingCurve?'<p>Below target when checked after 24 hours. Still live while we wait for the retention graph.</p>':'')+
    (r.decision==='editorial'?'<p>Selected for the main feed by editorial judgment. The last verified trial reading predates the share. The exact count at sharing is unknown.</p>':'')+
    nativeResults(r)+
    '<h3>Reading times and age</h3><p>Trial · '+snapshot(r.trialAt)+'<br>Latest · '+snapshot(r.viewsAt)+'</p>'+
    '<h3>Viewing and engagement</h3><p>'+
    (r.metricsAt?'Metricool · '+date(r.metricsAt,true)+' Zurich<br>':'')+
    (r.sharesAt?'Instagram shares · '+date(r.sharesAt,true)+' Zurich<br>':'')+
    (r.savesAt?'Instagram saves · '+date(r.savesAt,true)+' Zurich<br>':'')+
    (!r.metricsAt?'Three-second hold unavailable.':'')+'</p>'+
    readings([['3s hold',num(r.hold,1,'%')],['Average watch',num(r.watch,2,'s')],['Accounts reached',num(r.reach)],['Shares',num(r.shares)],['Saves',num(r.saves)],['Shares per 1,000',r.sharesAt?'—':rate(r.shares)],['Saves per 1,000',r.savesAt?'—':rate(r.saves)],['Length',num(r.seconds,1,'s')]])+
    '<h3>Before publication</h3><p>'+(r.forecast==null?'No recorded prediction.':r.forecast?'Predicted to reach 2,000 trial views by the deadline.':'Predicted to finish below 2,000 trial views by the deadline.')+'</p><p>Missing values appear as —.</p>');
}
function csv(rows,name){
  const fields=Array.from(new Set(rows.flatMap(Object.keys)));
  const quote=v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([[fields.join(','),...rows.map(row=>fields.map(k=>quote(row[k])).join(','))].join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='healwell-'+name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function pager(page,n,go,el){
  const end=Math.ceil(n/10);
  el.innerHTML=end<=1?'':'<button class="page" aria-label="Previous ten" '+(page?'':'disabled')+'>'+icon('left',14)+'</button> '+(page+1)+' / '+end+' <button class="page" aria-label="Next ten" '+(page+1>=end?'disabled':'')+'>'+icon('right',14)+'</button>';
  el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>go(page+(i?1:-1)));
}
function chart(reels){
  let selected;
  setupDeck(reels,r=>{
    selected=r;
    if($('#modes').children.length){page=Math.floor(reels.indexOf(r)/10);metric='growth';draw();}
  });
  let page=Math.floor(reels.indexOf(selected)/10), metric='growth';
  const modes={growth:'Growth',trialViews:'Views',hold:'3s hold',shares:'Shares',saves:'Saves'};
  $('#modes').innerHTML=Object.entries(modes).map(([m,label])=>'<button data-m="'+m+'">'+label+'</button>').join('');
  $('#modes').onclick=e=>{
    if(!e.target.dataset.m)return;
    metric=e.target.dataset.m;
    if(metric==='growth')page=Math.floor(reels.indexOf(selected)/10);
    else if(!reels.slice(page*10,page*10+10).some(r=>r[metric]!=null)){
      const last=reels.map(r=>r[metric]!=null).lastIndexOf(true);
      if(last>=0)page=Math.floor(last/10);
    }
    draw();
  };
  function draw(){
    $('#modes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',metric===b.dataset.m));
    $('#curve').hidden=metric!=='growth';
    $('#barsView').hidden=metric==='growth';
    if(metric==='growth'){growth(reels,selected);return;}
    pager(page,reels.length,p=>{page=p;draw();},$('#pages'));
    const batch=reels.slice(page*10,page*10+10),hold=metric==='hold',max=Math.max(1,...batch.map(r=>r[metric]||0));
    const unit=10**Math.floor(Math.log10(max/4));
    const step=hold?25:Math.max(1,Math.ceil(max/4/unit)*unit);
    const format=v=>hold?num(v,1,'%'):num(v);
    let html='';
    for(let i=0;i<5;i++)html+='<div class="tick" style="bottom:'+25*i+'%"><span>'+ (i*step>=1000?num(i*step/1000,1)+'k':format(i*step))+'</span></div>';
    $('#plot').dataset.metric=metric;
    $('#plot').innerHTML=html+'<div class="bars">'+batch.map(r=>{
      const v=r[metric], label=esc(r.title)+' · '+format(v);
      return '<button class="col '+(r.tier?'winner':r.shared?'feed':'')+'" data-name="'+label+'" aria-label="'+r.id+' '+label+' '+result(r)+'"><span class="bar" style="height:'+(v?25*v/step:0)+'%"><b'+(v==null?' class="missing"':'')+'>'+format(v)+'</b></span><small>'+r.id+'</small></button>';
    }).join('')+'</div>';
    $('#plot').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>showReel(batch[i]));
    const coverage=reels.filter(r=>r[metric]!=null).length+' of '+reels.length+' reels measured. ';
    const source=hold?'Metricool reports the percentage of views continuing past three seconds. ':
      reels.some(r=>r[metric+'At'])?'Instagram and Metricool counts. ':'Metricool counts. ';
    $('#explain').innerHTML=icon('info',15)+(metric==='trialViews'?'Last verified trial counts at different ages. Select a reel for timing and feed results.':coverage+source+'A dash means unavailable. Shared reels can include main feed activity. Select a reel for reading times.');
  }
  draw();
  window.addEventListener('resize',()=>{if(metric==='growth')growth(reels,selected);});
}
function outcomes(reels){
  const archived=reels.filter(r=>r.decision==='archived');
  const missed=reels.filter(r=>r.decision==='missed');
  const items=[...archived,...missed];
  if(!items.length)return;
  $('#results').hidden=false;
  $('#results a').hidden=!reels.some(r=>r.retentionApprox);
  $('#outcomes').innerHTML=items.map(r=>{
    const label=r.awaitingCurve?'Below target · Live':result(r);
    const hint=r.awaitingCurve?'Waiting for retention':r.decision==='archived'?'Before 24 hours':'At review';
    return '<button class="'+r.decision+'"><span class="thumb">'+photo(r)+'</span><span><small>'+label+'</small><b>'+esc(r.title)+'</b><span>'+r.id+' · '+num(r.trialViews)+' trial views</span><em>'+hint+'</em></span></button>';
  }).join('');
  $('#outcomes').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>showReel(items[i]));
  $('#outcomeNote').textContent=[archived.length+' archived early',missed.length+' below target at review',
    'Early archives are excluded from the 24 hour score.'].join('  ·  ');
}
function table(reels){
  const columns={title:'Reel',published:'Posted',trialViews:'Trial views',views:'Latest views',hold:'3s hold',shares:'Shares',decision:'Result'};
  let key='published',dir=-1,page=0;
  function draw(){
    $('#cols').innerHTML=Object.entries(columns).map(([k,label])=>'<th aria-sort="'+(k!==key?'none':dir===1?'ascending':'descending')+'"><button data-key="'+k+'">'+label+(key!==k?'':dir===1?' ↑':' ↓')+'</button></th>').join('');
    const q=$('#search').value.toLowerCase().trim(),status=$('#status').value;
    const list=reels.filter(r=>(r.id+' '+r.title).toLowerCase().includes(q)&&(status==='all'||(status==='feed'?r.shared:status==='open'?inTrial(r):status===r.decision)));
    list.sort((a,b)=>{
      const x=a[key],y=b[key];
      if(x==null||y==null)return (x==null)-(y==null);
      return dir*(typeof x==='string'?x.localeCompare(y):x-y);
    });
    const rows=list.slice(page*10,page*10+10);
    $('#rows').innerHTML=rows.map(r=>'<tr><td><div class="cell">'+thumb(r)+'<button><span>'+r.id+'</span>'+esc(r.title)+'</button></div></td><td>'+date(r.published,true)+'</td><td>'+num(r.trialViews)+'</td><td>'+num(r.views)+'</td><td>'+num(r.hold,1,'%')+'</td><td>'+num(r.shares)+'</td><td><span class="tag '+r.decision+'">'+result(r)+'</span>'+icon('right',14)+'</td></tr>').join('');
    $('#rows').querySelectorAll('tr').forEach((tr,i)=>tr.onclick=e=>{if(!e.target.closest("a"))showReel(rows[i]);});
    $('#rowcount').innerHTML=(list.length?'Showing '+(page*10+1)+' to '+(page*10+rows.length)+' of '+list.length+' reels':'No matching reels')+'<span></span>';
    pager(page,list.length,p=>{page=p;draw();},$('#rowcount span'));
  }
  $('#cols').onclick=e=>{
    const k=e.target.dataset.key;if(!k)return;
    dir=k===key?-dir:k==='title'?1:-1;key=k;page=0;draw();
  };
  $('#search').oninput=$('#status').onchange=()=>{page=0;draw();};
  draw();
}
function findings(notes,reels){
  function card(n,lead){
    return '<div class="row"><div class="eyebrow">'+(lead?icon('book')+'Latest finding':date(n.date))+'</div><span class="tag">'+esc(n.level)+'</span></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.summary)+'</p><div class="examples">'+n.ids.map(id=>{const reel=reels.find(r=>r.id===id);return thumb(reel);}).join('')+'</div><button class="link">Read the evidence '+icon('arrow')+'</button>';
  }
  function open(n){
    const parts={evidence:'What we saw',rival:'What else could explain it?',test:'What to test next',failure:'When to reconsider'};
    show(n.level+'  /  '+date(n.date),n.title,Object.entries(parts).map(([k,label])=>'<h3>'+label+'</h3><p>'+esc(n[k])+'</p>').join('')+
    n.ids.map((id)=>'<div class="cell">'+thumb(reels.find(r=>r.id===id))+'<button class="issue">'+esc(id+' · '+reels.find(r=>r.id===id).title)+icon('right')+'</button></div>').join(''));
    $('#detail').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>showReel(reels.find(r=>r.id===n.ids[i])));
  }
  $('#latest').innerHTML=card(notes[0],true);$('#latest button').onclick=()=>open(notes[0]);
  $('#findings').innerHTML=notes.map(n=>'<article class="panel note">'+card(n,false)+'</article>').join('');
  $('#findings').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>open(notes[i]));
}
function baseline(history){
  $('#outlier').innerHTML=thumb(history.reduce((a,b)=>a.views>b.views?a:b));
  let filtered;
  function draw(){
    const m=$('#period').value, list=history.filter(r=>m==='all'||r.date.slice(5,7)===m);
    filtered=list;trend(list);gallery(list);
    const views=list.map(r=>r.views).sort((a,b)=>a-b),n=views.length;
    const median=(views[Math.floor(n/2)]+views[Math.floor((n-1)/2)])/2;
    $('#pastNumbers').innerHTML=[['Releases',n],['Median',median],['Average',views.reduce((a,b)=>a+b,0)/n],['Without top reel',(views.reduce((a,b)=>a+b,0)-views[n-1])/(n-1)]].map(([k,v])=>'<span>'+k+'<b>'+num(v)+'</b></span>').join('');
    const max=views[n-1];
    $('#dist').innerHTML=list.map(r=>{
      const tip=date(r.date)+' · '+num(r.views)+' views';
      return '<button title="'+tip+'" aria-label="'+tip+'" class="'+(r.views===max?'peak':'')+'" style="height:'+Math.max(1,100*Math.log1p(r.views)/Math.log1p(max))+'%"></button>';
    }).join('');
    $('#dist').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
      const r=list[i];
      show('Historical release',date(r.date),thumb(r,'poster')+'<p>Metricool snapshot on 19 December 2026.</p>'+readings([['Views',num(r.views)],['Accounts reached',num(r.reach)],['Shares',num(r.shares)],['Saves',num(r.saves)],['3s hold',num(r.hold,1,'%')]]));
    });
  }
  window.addEventListener('resize',()=>trend(filtered));
  $('#period').onchange=draw;$('#historyCSV').onclick=()=>csv(history,'history');draw();
}
async function get(path){
  const r=await fetch(path,{cache:'no-cache'});if(!r.ok) throw Error('Cannot load report');return r.json();
}
async function init(){
  const [dates,history]=await Promise.all([get('reports/index.json'),get('history.json')]);
  const requested=new URLSearchParams(location.search).get('report');
  const selected=dates.includes(requested)?requested:dates[0];
  const {asOf,reels,notes}=await get('reports/'+selected+'.json');
  const [visuals,codes]=await Promise.all([get('reports/'+selected+'-visuals.json'),get('history-links.json')]);
  reels.forEach(r=>Object.assign(r,visuals[r.id]));
  history.forEach((r,i)=>r.code=codes[i]);
  const issueDate=d=>date(d.slice(0,10))+(d.length>10?' · '+d.slice(11,13)+':'+d.slice(13,15):'');
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[data-insights]');
    if(!link)return;
    event.preventDefault();
    showReel(reels.find(r=>r.id===link.dataset.insights));
  });
  outcomes(reels);
  retention(reels);
  $('#journal').hidden=false;
  $('#edition').textContent='Report '+pad(dates.length-dates.indexOf(selected));
  $('#issues').innerHTML=icon('calendar')+issueDate(selected)+icon('chevron',13);
  $('#issues').onclick=()=>show('Reel Lab','Report archive','<p>Each edition keeps the readings and findings available on that date. New editions are scheduled every three days.</p>'+dates.map((d,i)=>'<a class="issue" href="?report='+d+'">'+issueDate(d)+'<small>'+(d===selected?'Selected · ':'')+'Report '+pad(dates.length-i)+'</small></a>').join(''));
  $('#download').onclick=()=>csv(reels,selected);
  $('#stats').innerHTML=[['reel','Trial reels',reels.length],['award','Confirmed wins',reels.filter(r=>r.tier).length],['grid','On main feed',reels.filter(r=>r.shared).length],['clock','Still in trial',reels.filter(inTrial).length]].map(([id,label,n])=>'<div class="stat"><div>'+icon(id,19)+label+'</div><b>'+num(n)+'</b></div>').join('');
  $('#stamp').textContent='Latest reading · '+date(asOf,true)+' Zurich';
  $('#time').textContent=date(asOf,true)+' Zurich';
  chart(reels);table(reels);findings(notes,reels);baseline(history);
  $('#loading').hidden=true;$('#journal').hidden=false;
  const links=Array.from(document.querySelectorAll('nav a'));
  function highlight(){
    const last=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const active=links.filter(a=>last||$(a.hash).getBoundingClientRect().top<=140).pop()||links[0];
    links.forEach(a=>a.classList.toggle('active',a===active));
  }
  window.addEventListener('scroll',highlight,{passive:true});highlight();
  if(location.hash==='#results')$('#results').scrollIntoView();
  if(/^#retention(?:-[A-Z0-9]+)?$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
  if(links.some(a=>a.hash===location.hash))$(location.hash).scrollIntoView();
}
init().catch(e=>{console.error(e);$('#loading').textContent='The report could not load. Refresh this page to try again.';});
