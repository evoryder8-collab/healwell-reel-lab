'use strict';
function reelLink(r,content,cls=''){
  if(!/^[A-Za-z0-9_-]{8,18}$/.test(r.code))throw Error('Invalid reel link');
  const label=esc(r.title||date(r.date)+' · '+num(r.views)+' views');
  if(r.decision==='archived'){
    if(cls.includes('poster'))return '<span class="thumb poster">'+photo(r)+'</span>';
    return '<a class="ig '+cls+'" href="#retention-'+esc(r.id)+'" data-insights="'+esc(r.id)+'" aria-label="View archived insights for '+label+'">'+photo(r)+'<i aria-hidden="true">↗</i></a>';
  }
  return '<a class="ig '+cls+'" href="https://www.instagram.com/reel/'+r.code+'/" aria-label="Open '+label+' on Instagram" title="Open '+label+' on Instagram" target="_blank" rel="noopener noreferrer">'+content+'</a>';
}
function photo(r){
  if(r.code==='DgVa1uXRY9P')return '<span class="unavailable">VAULT<br>Cyber Monday<br>Open reel ↗</span>';
  return '<img loading="lazy" src="covers/'+r.code+'.webp" alt="">';
}
const thumb=(r,cls='')=>reelLink(r,photo(r)+'<i aria-hidden="true">▶</i>','thumb '+cls);
function setupDeck(reels,select){
  const deck=$('#deck'),ring=$('#ring');
  let current=Math.max(0,reels.findIndex(r=>r.id==='P21'));
  if(reels.length>10)current=Math.max(0,reels.map(r=>r.points.length>0).lastIndexOf(true));
  ring.innerHTML=reels.map((r,i)=>'<div class="slide" data-i="'+i+'">'+thumb(r)+'<button aria-label="Select '+esc(r.title)+'"></button></div>').join('');
  function move(i){
    current=(i+reels.length)%reels.length;
    const r=reels[current];
    Array.from(ring.children).forEach((el,j)=>{
      let d=j-current;
      if(d>reels.length/2)d-=reels.length;
      if(d<-reels.length/2)d+=reels.length;
      const visible=Math.abs(d)<=2,active=d===0;
      el.style.setProperty('--i',Math.max(-3,Math.min(3,d)));
      el.style.setProperty('--depth',Math.min(3,Math.abs(d)));
      el.style.opacity=visible?1:0;
      el.style.pointerEvents=visible?'auto':'none';
      el.inert=!visible;
      el.querySelector('a').tabIndex=active?0:-1;
      el.querySelector('a').setAttribute('aria-hidden',!active);
      el.querySelector('button').hidden=active;
      el.classList.toggle('selected',active);
    });
    $('#caption').innerHTML='<b>'+esc(r.title)+'</b><span>'+r.id+' &nbsp; · &nbsp; '+(current+1)+' / '+reels.length+'</span>';
    select(r);
  }
  ring.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button){move(+button.parentElement.dataset.i);deck.focus({preventScroll:true});}
  });
  $('#prev').onclick=()=>move(current-1);
  $('#next').onclick=()=>move(current+1);
  deck.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(current+(e.key==='ArrowLeft'?-1:1));}
  };
  let x=null;
  ring.onpointerdown=e=>{x=e.clientX;};
  ring.onpointercancel=()=>x=null;
  ring.onpointerup=e=>{
    if(x!==null&&Math.abs(e.clientX-x)>32){
      const prevent=ev=>{ev.preventDefault();ev.stopPropagation()};
      ring.addEventListener('click',prevent,{once:true,capture:true});
      setTimeout(()=>ring.removeEventListener('click',prevent,true),350);
      move(current+Math.sign(x-e.clientX));
    }
    x=null;
  };
  ring.ondragstart=()=>false;
  move(current);
  return r=>move(reels.indexOf(r));
}
function series(points){
  return points.map(([x,y],i)=>{
    if(!i)return 'M'+x+' '+y;
    const [a,b]=points[i-1],c=(x-a)*.36;
    return 'C'+(a+c)+' '+b+' '+(x-c)+' '+y+' '+x+' '+y;
  }).join('');
}
function growth(reels,r){
  const stage=$('#growth'),w=Math.max(240,stage.clientWidth),h=183,l=39,t=14,b=h-26,right=w-14;
  const readings=r.points;
  const max=Math.max(2000,...reels.flatMap(o=>o.points.map(p=>p[1])));
  const top=Math.ceil(max/500)*500;
  const hours=Math.max(24,Math.ceil(Math.max(...reels.flatMap(o=>o.points.map(p=>p[0])))/43200)*12);
  const x=s=>l+s/(hours*3600)*(right-l),y=v=>b-v/top*(b-t);
  const project=o=>o.points.map(([a,v])=>[x(a),y(v)]);
  let svg='<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#4db499" stop-opacity=".3"/><stop offset="1" stop-color="#4db499" stop-opacity=".02"/></linearGradient></defs>';
  for(let j=0;j<=4;j++){
    const v=j*top/4,yy=y(v);
    svg+='<path class="guide" d="M'+l+' '+yy+'H'+right+'"/><text x="'+(l-8)+'" y="'+(yy+4)+'" text-anchor="end">'+(v>=1000?num(v/1000,2)+'k':v)+'</text>';
    svg+='<text x="'+x(j*hours*900)+'" y="'+(h-5)+'" text-anchor="middle">'+(hours*j/4)+'h</text>';
  }
  const line=(a,c)=>'<path class="'+c+'" d="'+series(a)+'"/>';
  for(const other of reels){
    if(other===r||!other.points.length)continue;
    const a=project(other);
    svg+=line(a,'ghost')+a.map(([u,v])=>'<circle fill="#b6cfc8" cx="'+u+'" cy="'+v+'" r="2.7"/>').join('');
  }
  const p=project(r);
  if(p.length>1)svg+='<path fill="url(#wash)" d="'+series(p)+' L'+p[p.length-1][0]+' '+b+' H'+p[0][0]+'Z"/>'+line(p,'trace');
  if(p.length)svg+='<path class="cursor" d="M0 '+t+'V'+b+'"/>'+p.map(([u,v])=>'<circle class="point" cx="'+u+'" cy="'+v+'" r="4.5"/>').join('')+'<circle class="hot" r="6"/>';
  stage.innerHTML=svg+'</svg>';
  $('#readout').innerHTML=thumb(r)+'<div><b>'+esc(r.title)+'</b><span id="at"></span></div><button class="link" id="more">Details '+icon('right',14)+'</button><div id="graphNav"><button aria-label="Previous curve">'+icon('left')+'</button><button aria-label="Next curve">'+icon('right')+'</button></div>';
  $('#graphNav').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{$(i?'#next':'#prev').click();$('#graphNav').children[i].focus({preventScroll:true})});
  $('#more').onclick=()=>showReel(r);
  $('#graphHelp').textContent=p.length===1?'One verified trial reading. A trend needs a second point.':p.length?'Dots are verified readings. Curves connect them as a visual guide. Faint lines show the other trials.':'No verified trial readings yet.';
  const control=$('#scrub');
  control.hidden=p.length<2;
  control.max=Math.max(0,p.length-1);
  control.value=control.max;
  const inspect=i=>{
    if(!p.length)return $('#at').textContent='Unavailable';
    const [u,v]=p[i];
    stage.querySelector('.cursor').setAttribute('transform','translate('+u+' 0)');
    stage.querySelector('.hot').setAttribute('cx',u);
    stage.querySelector('.hot').setAttribute('cy',v);
    $('#at').textContent=num(readings[i][1])+' views at '+age(readings[i][0]);
    control.value=i;
    control.setAttribute('aria-valuetext',$('#at').textContent);
  };
  stage.onpointermove=stage.onpointerdown=e=>{
    if(!p.length)return;
    const pos=e.clientX-stage.getBoundingClientRect().left;
    inspect(p.reduce((best,pt,i)=>Math.abs(pt[0]-pos)<Math.abs(p[best][0]-pos)?i:best,0));
  };
  control.oninput=()=>inspect(+control.value);
  inspect(p.length-1);
}
function retention(reels){
  const rows=reels.filter(r=>r.retentionApprox?.length);
  if(!rows.length)return;
  const panel=$('#retention'),control=$('#second');
  panel.hidden=false;
  const end=Math.max(...rows.map(r=>r.retentionApprox.length-1));
  const x=i=>32+258*i/end, y=v=>112-v;
  control.max=end;
  control.value=2;
  $('#traces').innerHTML=rows.map(r=>{
    const values=r.retentionApprox;
    const points=values.map((v,i)=>x(i)+','+y(v)).join(' ');
    return '<article id="retention-'+esc(r.id)+'"><div class="cell">'+thumb(r)+'<button>'+esc(r.title)+'<small>'+r.id+' · '+num(r.trialViews)+' views</small></button><output></output></div>'+
      '<svg viewBox="0 0 304 136" role="img" aria-label="Approximate retention from second zero in percent, '+values.join(', ')+'">'+
      [100,50,0].map(v=>'<path d="M32 '+y(v)+'H290" stroke="#dfe7e1"/><text x="0" y="'+(y(v)+4)+'">'+v+'%</text>').join('')+
      [0,2,Math.floor(end/2),end].map(t=>'<text x="'+x(t)+'" y="130" text-anchor="middle">'+t+'s</text>').join('')+
      '<polyline fill="none" stroke="#117a69" stroke-width="2.6" stroke-linejoin="round" points="'+points+'"/>'+
      '<g><path d="M0 12V112" stroke="#bb7623" stroke-dasharray="3 3"/><circle r="4.5" fill="#bb7623" stroke="white"/></g></svg></article>';
  }).join('');
  const cards=Array.from($('#traces').children);
  cards.forEach((card,i)=>card.querySelector('button').onclick=()=>showReel(rows[i]));
  control.oninput=()=>{
    const t=Number(control.value);
    $('#secLabel').textContent=t+'s';
    cards.forEach((card,i)=>{
      const v=rows[i].retentionApprox[t],cursor=card.querySelector('g');
      card.querySelector('output').textContent=v==null?'Ended':'≈'+v+'%';
      cursor.style.display=v==null?'none':'';
      cursor.setAttribute('transform','translate('+x(t)+' 0)');
      if(v!=null)cursor.querySelector('circle').setAttribute('cy',y(v));
    });
  };
  control.oninput();
}
function trend(rows){
  const el=$('#trend'),w=Math.max(230,el.clientWidth),h=170,b=141,t=11,l=40;
  const vals=rows.slice(6).map((r,i)=>rows.slice(i,i+7).map(s=>s.views).sort((a,b)=>a-b)[3]);
  const top=Math.ceil(Math.max(...vals)/1000)*1000;
  const x=i=>l+(w-l-8)*i/(vals.length-1),y=v=>b-(b-t)*v/top;
  const p=vals.map((v,i)=>[x(i),y(v)]);
  let s='<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">';
  for(let j=0;j<=2;j++){
    const v=j*top/2;
    s+='<path class="guide" d="M'+l+' '+y(v)+'H'+w+'"/><text text-anchor="end" x="32" y="'+(y(v)+4)+'">'+num(v)+'</text>';
  }
  s+='<path class="trace" d="'+series(p)+'"/><circle class="hot" r="5"/>';
  for(const i of [0,vals.length-1])s+='<text text-anchor="'+(i?'end':'start')+'" x="'+x(i)+'" y="163">'+date(rows[i+6].date).slice(0,-5)+'</text>';
  el.innerHTML=s+'</svg>';
  const set=i=>{
    el.querySelector('circle').setAttribute('cx',x(i));el.querySelector('circle').setAttribute('cy',p[i][1]);
    $('#typical').textContent=num(vals[i])+' median views · '+date(rows[i].date).slice(0,-5)+' to '+date(rows[i+6].date).slice(0,-5);
    if(el.getAttribute('aria-valuenow')!==String(i+1)){
      const sample=rows.slice(i,i+7);
      const mid=sample.findIndex(r=>r.views===vals[i]);
      $('#seven').innerHTML=sample.map((r,j)=>'<div>'+thumb(r,j===mid?'median':'')+'<small>'+num(r.views)+'</small></div>').join('');
    }
    el.setAttribute('aria-valuetext',$('#typical').textContent);
    el.setAttribute('aria-valuenow',i+1);
  };
  el.removeAttribute('aria-valuenow');
  el.setAttribute('aria-valuemax',vals.length);
  el.onpointermove=el.onpointerdown=e=>set(Math.min(vals.length-1,Math.max(0,Math.round((e.clientX-el.getBoundingClientRect().left-l)/(w-l-8)*(vals.length-1)))));
  el.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();set(Math.min(vals.length-1,Math.max(0,+el.getAttribute('aria-valuenow')+(e.key==='ArrowLeft'?-2:0))));}};
  set(vals.length-1);
}
function gallery(rows){
  const box=$('#gallery'),more=$('#expand');
  let shown=0;
  box.replaceChildren();
  function add(){
    const batch=rows.slice(shown,shown+12);
    box.insertAdjacentHTML('beforeend',batch.map(r=>'<article>'+thumb(r)+'<b>'+num(r.views)+' views</b><small>'+date(r.date)+'</small></article>').join(''));
    shown+=batch.length;more.hidden=shown>=rows.length;
    more.textContent='Show '+Math.min(12,rows.length-shown)+' more reels';
  }
  more.onclick=add;add();
}
