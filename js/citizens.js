const C=window.CFG||{},LIVE=!!(C.url&&C.key),NICK=/^[A-Za-z0-9_.\-А-Яа-яЁё]{2,32}$/;
const LS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},SS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let CIT=[],ME=null,CERR='';
const cn=id=>D.countries.find(c=>c.id==id)?.name||id,fd=s=>new Date(s).toLocaleDateString('ru');
const hdr=t=>({apikey:C.key,'Content-Type':'application/json',Authorization:'Bearer '+(t||C.key)});
const DEMO='<p class="err">Демо-режим: база не подключена. Население — 0, записи не сохраняются в общий реестр.</p>';
async function sess(){let s=LS('sb');if(s&&s.exp>Date.now()/1000+60)return s;
 if(s?.rt){const r=await fetch(C.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:hdr(),body:JSON.stringify({refresh_token:s.rt})});
  if(r.ok){const j=await r.json();s={t:j.access_token,rt:j.refresh_token,uid:j.user.id,exp:j.expires_at};SS('sb',s);return s}}
 const r=await fetch(C.url+'/auth/v1/signup',{method:'POST',headers:hdr(),body:'{}'});if(!r.ok)throw 0;
 const j=await r.json();s={t:j.access_token,rt:j.refresh_token,uid:j.user.id,exp:j.expires_at||Math.floor(Date.now()/1000)+3600};SS('sb',s);return s}
async function loadCit(){CERR='';ME=null;
 if(!LIVE){ME=LS('demo');CIT=[];return}
 try{const r=await fetch(C.url+'/rest/v1/citizens?select=nick,country,joined_at&order=joined_at.desc&limit=2000',{headers:hdr()});if(!r.ok)throw 0;CIT=await r.json()}catch{CERR='База недоступна.';CIT=[];return}
 try{if(LS('sb')){const s=await sess(),m=await fetch(C.url+'/rest/v1/citizens?select=nick,country,joined_at&user_id=eq.'+s.uid,{headers:hdr(s.t)});if(m.ok)ME=(await m.json())[0]||null}}catch{}}
async function join(nick,country){nick=(ME?ME.nick:nick).trim().replace(/^@/,'');
 if(!NICK.test(nick))return'Ник: 2–32 символа — буквы, цифры, _ . -';
 if(!LIVE){SS('demo',{nick,country,joined_at:ME?.joined_at||new Date().toISOString(),demo:1});await loadCit();return''}
 try{const s=await sess(),h={...hdr(s.t),Prefer:'return=minimal'};
  const r=ME?await fetch(C.url+'/rest/v1/citizens?user_id=eq.'+s.uid,{method:'PATCH',headers:h,body:JSON.stringify({country})}):await fetch(C.url+'/rest/v1/citizens',{method:'POST',headers:h,body:JSON.stringify({user_id:s.uid,nick,country})});
  if(!r.ok){const e=await r.text();return/duplicate|unique/.test(e)?'Этот ник уже занят.':/wait/.test(e)?'Сменить гражданство можно раз в час.':'Не удалось сохранить. Попробуйте позже.'}}
 catch{return'Нет входа в базу: проверьте ключи в config.js и включённый Anonymous sign-ins.'}
 await loadCit();if(location.hash=='#/population')route();return''}
const li=c=>`<li><span>${esc(c.nick)}</span><i>${fd(c.joined_at)}</i></li>`;
function citBlock(o){const l=CIT.filter(c=>c.country==o.id);
 return`<hr><h3>Население: <b>${l.length}</b></h3>${LIVE?'':DEMO}${CERR?`<p class="err">${CERR}</p>`:''}<button class="btn" id="join">📜 Стать гражданином</button><input id="cq" placeholder="Поиск по никам" aria-label="Поиск по никам"><ol class="reg" id="reg">${l.map(li).join('')||'<li>Реестр пуст.</li>'}</ol>`}
function bindCit(o){const l=CIT.filter(c=>c.country==o.id);
 $('#cq').oninput=e=>{const q=e.target.value.toLowerCase();$('#reg').innerHTML=l.filter(c=>c.nick.toLowerCase().includes(q)).map(li).join('')||'<li>Никого не найдено.</li>'};
 $('#join').onclick=()=>joinForm(o)}
const cert=m=>`<button class="x" aria-label="Закрыть">✕</button><div class="cert"><div class="seal">🐸</div><h2>Свидетельство о гражданстве</h2><p>Настоящим удостоверяется, что</p><h3>${esc(m.nick)}</h3><p>является гражданином государства</p><h3>${esc(cn(m.country))}</h3><p>Дата вступления: ${fd(m.joined_at)}</p>${m.demo?'<p class="err">Демо-режим: запись только в вашем браузере.</p>':''}</div>`;
function joinForm(o){const cur=ME&&ME.country;if(cur==o.id){dlg.innerHTML=cert(ME);return}
 dlg.innerHTML=`<button class="x" aria-label="Закрыть">✕</button><h2>Гражданство: ${esc(o.name)}</h2>${LIVE?'':DEMO}${cur?`<p>Сейчас вы гражданин: <b>${esc(cn(cur))}</b>. При смене вы покинете его реестр.</p>`:''}<label>Ваш ник Twitch или Telegram<input id="nk" maxlength="33" autocomplete="off" value="${esc(ME?.nick||'')}" ${ME?'disabled':''}></label><p class="err" id="er"></p><button class="btn" id="ok">${cur?'Сменить гражданство':'Принять гражданство'}</button>`;
 $('#ok').onclick=async()=>{if(cur&&!confirm(`Сменить гражданство: ${cn(cur)} → ${o.name}?`))return;
  const b=$('#ok');b.disabled=true;const e=await join($('#nk').value,o.id);b.disabled=false;
  if(e)$('#er').textContent=e;else dlg.innerHTML=cert(ME)}}
P.population=()=>{const cs=D.countries.filter(c=>c.pin).map(c=>({c,n:CIT.filter(x=>x.country==c.id).length})).sort((a,b)=>b.n-a.n),mx=Math.max(1,...cs.map(x=>x.n));
 return`<h1>Население мира</h1>${LIVE?'':DEMO}${CERR?`<p class="err">${CERR}</p>`:''}<div class="alert"><span>👥</span><div><h3>Всего граждан</h3><p class="tot">${CIT.length}</p></div></div><h2 class="sec">Рейтинг государств</h2><ol class="rank">${cs.map(({c,n})=>`<li><span>${esc(c.name)}</span><b>${n}</b><div class="bar" style="width:${n/mx*100}%"></div></li>`).join('')}</ol><h2 class="sec">Недавно вступившие</h2><ol class="reg">${CIT.slice(0,10).map(c=>`<li><span>${esc(c.nick)} — ${esc(cn(c.country))}</span><i>${fd(c.joined_at)}</i></li>`).join('')||'<li>Реестр пуст.</li>'}</ol>`};
