const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TYPES={countries:['Государства','🏰'],characters:['Персонажи','🧙'],memes:['Мемология','🐸'],events:['Летопись','📜']};
const R=[['','Главная'],['map','Карта'],['countries','Государства'],['characters','Персонажи'],['memes','Мемология'],['events','Летопись'],['archive','Архив']];
const TW='https://www.twitch.tv/chepirkaaa',TG='https://t.me/chepirkaaaaa',D={},dlg=$('#dlg');
const ARR=[['r','M650 250Q690 255 712 285'],['r','M620 335Q660 340 690 350'],['r','M585 408L632 405'],['r','M540 463L606 463'],['r','M662 525L700 528'],['b','M820 258Q790 240 762 250'],['b','M805 287L775 305'],['b','M760 395Q715 405 682 412'],['b','M832 490L756 505'],['b','M722 568L672 575']];
const FL=[[720,238],[712,283],[745,318],[590,305],[640,404],[618,462],[703,462],[748,550]];
let store={get:()=>{try{return JSON.parse(localStorage.getItem('cl')||'[]')}catch{return[]}},set:v=>{try{localStorage.setItem('cl',JSON.stringify(v))}catch{}}};

const card=(t,o)=>`<article class="card" tabindex="0" data-t="${t}" data-id="${esc(o.id)}"><span class="ic">${o.icon||TYPES[t][1]}</span><h3>${esc(o.name)}</h3><p>${esc(o.short||'Сведения пока неизвестны.')}</p></article>`;
const grid=(t,a)=>`<div class="grid">${a.map(o=>card(t,o)).join('')}</div>`;
const sec=(t,h,a)=>`<h2 class="sec">${h}</h2>${grid(t,a)}`;
const page=(t,x='')=>`<h1>${TYPES[t][0]}</h1>${x}${grid(t,D[t])}`;
const alertsCard=()=>`<div class="alert"><span>🔔</span><div><h3>Мем Алёртс</h3><p>Минутный праздник — любимое событие чата. Все хотят его постоянно.</p></div><button class="btn" id="alerts">Запустить!</button></div>`;

const mapHTML=()=>`<div class="mapbox"><div class="mv"><div class="mw"><img src="public/images/world-map.jpg" alt="Карта мира" draggable="false"><svg viewBox="0 0 1280 853"><defs>${['r','b'].map(c=>`<marker id="m${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c=='r'?'#c0281c':'#1f4fa8'}"/></marker>`).join('')}</defs>${ARR.map(([c,d],i)=>`<path class="ar ${c}" d="${d}" marker-end="url(#m${c})" style="animation-delay:${i*.25}s"/>`).join('')}${FL.map(([x,y],i)=>`<circle class="fl" cx="${x}" cy="${y}" r="16" style="animation-delay:${i*.45}s"/>`).join('')}${D.countries.filter(c=>c.pin).map(c=>`<g class="pin" data-id="${esc(c.id)}"><title>${esc(c.name)}</title><circle cx="${c.pin[0]}" cy="${c.pin[1]}" r="${c.pin[2]||62}"/></g>`).join('')}<text class="egg" data-egg="🐸 Ква!" x="40" y="800">🐸</text><text class="egg" data-egg="🍄 Гриб найден!" x="1215" y="60">🍄</text></svg></div></div><div class="zc"><button data-z="1" aria-label="Приблизить">+</button><button data-z="-1" aria-label="Отдалить">−</button><button data-z="0" aria-label="Сбросить">⟲</button></div></div>`;

function initMap(el){
 const mv=el.querySelector('.mv'),mw=el.querySelector('.mw'),P=new Map();let x=0,y=0,k=1,d0=0,moved=0;
 const clamp=()=>{const w=mv.clientWidth,h=mv.clientHeight;k=Math.min(6,Math.max(1,k));x=Math.min(0,Math.max(w*(1-k),x));y=Math.min(0,Math.max(h*(1-k),y));mw.style.transform=`translate(${x}px,${y}px) scale(${k})`};
 const zoom=(f,cx,cy)=>{const n=Math.min(6,Math.max(1,k*f));x=cx-(cx-x)*n/k;y=cy-(cy-y)*n/k;k=n;clamp()};
 mv.onwheel=e=>{e.preventDefault();const r=mv.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)};
 mv.onpointerdown=e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;d0=0};
 mv.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(P.size==2){const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=mv.getBoundingClientRect();if(d0)zoom(d/d0,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);d0=d;moved=99}
  else{moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){try{mv.setPointerCapture(e.pointerId)}catch{}x+=dx;y+=dy;clamp()}}};
 mv.onpointerup=mv.onpointercancel=e=>{P.delete(e.pointerId);d0=0};
 mv.onclick=e=>{if(moved>6)return;const g=e.target.closest('.pin');if(g)show('countries',g.dataset.id);else if(e.target.dataset.egg)toast(e.target.dataset.egg)};
 el.querySelectorAll('.zc button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(!z){k=1;x=y=0;clamp()}else zoom(z>0?1.4:1/1.4,mv.clientWidth/2,mv.clientHeight/2)});
 addEventListener('resize',clamp);
}

function show(t,id){const o=D[t].find(i=>i.id===id);if(!o)return;const f=Object.entries(o.facts||{}).filter(([,v])=>v);
 dlg.innerHTML=`<button class="x" aria-label="Закрыть">✕</button><div class="big">${o.icon||TYPES[t][1]}</div><h2>${esc(o.name)}</h2><p>${esc(o.desc||o.short||'Сведения пока неизвестны.')}</p>${f.length?`<dl>${f.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}`;dlg.showModal()}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800)}
function alerts(){for(let i=0;i<36;i++){const s=document.createElement('span');s.className='cf';s.textContent=['🐸','🍄','✨','🔔'][i%4];s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()*.8+'s';document.body.append(s);setTimeout(()=>s.remove(),4000)}
 store.set([{t:'Мем Алёртс! Минутный праздник.',d:new Date().toLocaleString('ru')},...store.get()]);toast('🔔 Мем Алёртс! Запись добавлена в летопись');if(location.hash=='#/events')route()}

const P={
'':()=>`<section class="hero"><h1>Добро пожаловать в Чепыркократию</h1><p>Мир, в котором стримы становятся историей, мемы обретают бессмертие.</p><a class="btn tw" href="${TW}" target="_blank" rel="noopener">Twitch</a><a class="btn tg" href="${TG}" target="_blank" rel="noopener">Telegram</a></section>${mapHTML()}${alertsCard()}${sec('events','Последние события',D.events.slice(-3).reverse())}${sec('memes','Популярные мемы',D.memes)}${sec('characters','Персонажи',D.characters)}${sec('countries','Государства',D.countries)}<p class="note">🐸 Чепырке нравятся зелёные лягушки, особенно с болотной эстетикой.</p>`,
map:()=>`<h1>Карта мира</h1>${mapHTML()}<p class="note">Колесо мыши или щипок — масштаб, перетаскивание — перемещение, касание государства — сведения.</p>`,
countries:()=>page('countries'),
characters:()=>page('characters','<p class="note">Персонажи Чепыркограда придерживаются нейтралитета и дружат со всеми.</p>'),
memes:()=>page('memes'),
events:()=>`<h1>Летопись</h1>${alertsCard()}${store.get().length?`<div class="grid">${store.get().map(l=>`<article class="card"><span class="ic">🔔</span><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p></article>`).join('')}</div>`:''}${grid('events',D.events)}`,
archive:()=>`<h1>Архив</h1><input id="q" placeholder="Поиск по всем разделам…" aria-label="Поиск"><div id="res" class="grid"></div>`};
const H={archive(){const all=Object.keys(TYPES).flatMap(t=>D[t].map(o=>[t,o])),f=()=>{const q=$('#q').value.toLowerCase(),r=all.filter(([t,o])=>(o.name+' '+(o.short||'')+' '+(o.desc||'')).toLowerCase().includes(q));$('#res').innerHTML=r.map(([t,o])=>card(t,o)).join('')||'<p>Ничего не найдено. Попробуйте другое слово.</p>'};$('#q').oninput=f;f()}};

function route(){const r=location.hash.replace(/^#\//,''),k=r in P?r:'';$('#app').innerHTML=P[k]();$$('.mapbox').forEach(initMap);H[k]?.();
 $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k==k));$('#nav').classList.remove('open')}
document.addEventListener('click',e=>{const c=e.target.closest('.card[data-t]');if(c)show(c.dataset.t,c.dataset.id);
 if(e.target.id=='alerts')alerts();if(e.target.id=='bg')$('#nav').classList.toggle('open');
 if(e.target.id=='frog'){const n=(window._f=(window._f||0)+1);toast(n%5?'Ква!':'🐸 Перенпонки найдены!')}
 if(e.target==dlg||e.target.classList.contains('x'))dlg.close()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.matches?.('.card[data-t]'))e.target.click()});
$('#nav').innerHTML=R.map(([k,n])=>`<a href="#/${k}" data-k="${k}">${n}</a>`).join('');
Promise.all(Object.keys(TYPES).map(t=>fetch(`data/${t}.json`).then(r=>r.json()).then(j=>D[t]=j))).then(()=>{route();addEventListener('hashchange',route)})
 .catch(()=>$('#app').innerHTML='<h1>Данные не загрузились</h1><p>Откройте сайт через локальный сервер (<code>python -m http.server</code>) или GitHub Pages.</p>');
