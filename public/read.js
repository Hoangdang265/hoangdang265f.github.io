/* Góc đọc: số đọc hôm nay, lộ trình bài học, câu chuyện có thật, tin kèm bài để hiểu. Tiến độ chỉ lưu trên máy này */
const RKEY='fs_read',dayNo=(t=Date.now())=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/864e5);
let RD={done:{},days:[],pos:{},big:0};try{RD={...RD,...JSON.parse(localStorage[RKEY]||'{}')}}catch{}
const rdSave=()=>{try{localStorage[RKEY]=JSON.stringify(RD)}catch{}};
/* Một kho bài chung: k = les (bài học) hoặc tale (câu chuyện) */
const ART=[...LESSONS.map((x,i)=>({...x,k:'les',no:i+1,tag:CHAPTERS[x.ch][0]})),...TALES.map(x=>({...x,k:'tale',tag:x.k+' · '+x.y,theme:x.k})),
  ...SWAN.entries.filter(e=>STORIES[e.id]).map(e=>({id:e.id,k:'tale',t:e.title,y:e.year,theme:e.cat,tag:[e.year,e.cat].filter(Boolean).join(' · '),hook:STORIES[e.id].hook,parts:STORIES[e.id].parts,note:e.lesson,extra:STORIES[e.id].note,src:e.sources,st:e.status}))];
const artOf=id=>ART.find(a=>a.id===id),LESN=ART.filter(a=>a.k==='les'),TALEN=ART.filter(a=>a.k==='tale'),isDone=id=>!!RD.done[id];
const mins=a=>Math.max(2,Math.round([a.hook,a.note||'',a.extra||'',...a.parts.map(p=>p[1])].join(' ').split(/\s+/).length/190));
/* Câu chuyện của ngày: xoay vòng theo ngày, ưu tiên bài chưa đọc; trong một ngày thì không đổi. Hàm thuần */
function pickDay(list,day,doneBefore){const n=list.length;for(let i=0;i<n;i++){const a=list[(day*7+i)%n];if(!doneBefore(a.id))return a}return list[(day*7)%n]}
function streakOf(days,d){const s=new Set(days);let i=s.has(d)?d:d-1,n=0;while(s.has(i--))n++;return n}
const before=id=>RD.done[id]&&RD.done[id]<dayNo(),dayTale=()=>pickDay(TALEN,dayNo(),before),dayLes=()=>LESN.find(a=>!before(a.id))||LESN[dayNo()%LESN.length];
const lesFor=t=>{const m=NEWSMAP.find(([r])=>r.test(t||''));return m?artOf(m[1]):null};
/* ---------- Tranh bìa vẽ bằng nét, mỗi chủ đề một hình ---------- */
const PIC={
 grow:'<path d="M20 150h280" opacity=".35"/><path d="M52 150v-18M96 150v-30M140 150v-48M184 150v-70M228 150v-96M272 150V30" stroke-width="16"/><path d="m44 112 52-22 44-20 44-26 44-24 38-14" stroke-dasharray="2 9"/>',
 fall:'<path d="M20 150h280" opacity=".35"/><path d="m22 96 40-26 34 14 40-48 28 22 26 62 30-10 26 32 48 6"/><circle cx="136" cy="36" r="9" fill="currentColor"/><path d="m272 126 24 22-30 8"/>',
 coin:'<ellipse cx="112" cy="138" rx="58" ry="15"/><path d="M54 138v-20c0 20 116 20 116 0v20M54 118V98c0 20 116 20 116 0v20M54 98V78c0 20 116 20 116 0v20"/><ellipse cx="112" cy="78" rx="58" ry="15"/><circle cx="232" cy="82" r="42"/><path d="M232 58v48M246 68c-6-8-28-8-28 4 0 14 30 8 30 22 0 12-24 12-32 2"/>',
 bank:'<path d="M60 66 160 22l100 44zM60 66h200M74 134h172M62 152h196"/><path d="M88 76v50M124 76v50M160 76v50M196 76v50M232 76v50" stroke-width="9"/>',
 scale:'<path d="M160 26v122M116 150h88M76 56l168-16"/><path d="m76 56-30 56h60zM244 40l-30 56h60z"/><path d="M46 112c6 18 54 18 60 0M214 96c6 18 54 18 60 0"/><circle cx="160" cy="26" r="7" fill="currentColor"/>',
 wave:'<path d="M14 116c30-54 58-54 86 0s58 54 86 0 58-54 86 0 26 30 34 32"/><path d="M14 142c30-54 58-54 86 0s58 26 86 0 58-54 86 0" opacity=".4"/><circle cx="58" cy="50" r="15"/>',
 mask:'<path d="M70 44c60 22 120 22 180 0 6 66-28 108-90 114C98 152 64 110 70 44z"/><path d="M100 84c14-12 32-10 40 4-14 8-30 8-40-4zM220 84c-14-12-32-10-40 4 14 8 30 8 40-4z" fill="currentColor"/><path d="M128 126c20-12 44-12 64 0"/>',
 bubble:'<circle cx="150" cy="82" r="54"/><circle cx="238" cy="112" r="26"/><circle cx="74" cy="122" r="18"/><path d="M118 62c6-14 18-22 32-22M224 100c4-6 8-8 14-8"/><path d="m262 46 14-14M276 58h18M252 36V18"/>',
 book:'<path d="M160 50c-28-20-66-24-104-16v104c38-8 76-4 104 16 28-20 66-24 104-16V34c-38-8-76-4-104 16zM160 50v104"/><path d="M80 64c20-3 38-1 56 6M80 88c20-3 38-1 56 6M184 70c18-7 36-9 56-6M184 94c18-7 36-9 56-6" opacity=".6"/>',
 cam:'<rect x="68" y="54" width="184" height="98" rx="14"/><path d="M112 54l12-22h54l12 22"/><circle cx="160" cy="102" r="33"/><circle cx="160" cy="102" r="16"/><path d="M222 74h10"/>',
 head:'<path d="M126 152v-26c-30-10-46-32-42-60 4-30 32-46 66-44 36 2 60 26 60 58l16 26-18 4v18c0 10-8 14-20 12l-16-2v14"/><path d="M118 74c0-18 24-24 32-10 12-12 34-2 30 14-3 14-20 24-32 32-12-8-29-20-30-36z" opacity=".7"/>',
 key:'<circle cx="104" cy="88" r="38"/><circle cx="104" cy="88" r="13"/><path d="M142 88h118M226 88v28M250 88v20"/>'};
const PICOF={laikep:'grow',lamphat:'coin',duphong:'key',no:'scale',cohoi:'scale',cophieu:'bank',pe:'scale',dongtien:'coin',cotuc:'coin',chiso:'grow',laisuat:'bank',tygia:'scale',traiphieu:'scale',chuky:'wave',thanhkhoan:'wave',dadang:'key',lo50:'fall',margin:'fall',somat:'head',fomo:'bubble',groner:'grow',buffettbet:'scale',bogle:'grow',vni2007:'fall',doimoi:'coin',weimar:'coin',nixon:'key',volcker:'bank',nikkei:'fall',svb:'bank',kodak:'cam',tulip:'bubble',southsea:'bubble',dotcom:'bubble',asia97:'wave',flash:'fall',gfc:'fall',plaza:'scale',pecora:'scale',barings:'bank',ltcm:'fall',jekyll:'bank',ftx:'bubble',wirecard:'coin',hunt:'coin',goldsupp:'scale',libor:'wave',archegos:'fall',vtp:'bank',flc:'grow',jpm:'scale',enron:'bank'};
const HUES=[['#2b5cff','#0fb5c9'],['#7a3cff','#c0469e'],['#b4531a','#c98a12'],['#0c7a5f','#1f9fc0'],['#a3264f','#7a3cc9'],['#33459c','#6a5be0']];
const hueOf=a=>a.k==='les'?a.ch:TALEN.indexOf(a)%HUES.length;
const cover=a=>{const h=HUES[hueOf(a)];return `<span class="cv" style="--c1:${h[0]};--c2:${h[1]}" aria-hidden="true"><svg viewBox="0 0 320 180" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${PIC[PICOF[a.id]||(a.k==='les'?'book':'mask')]}</svg></span>`};
const metaOf=a=>`${isDone(a.id)?'<span class="rdk">✓ Đã đọc</span> · ':''}${mins(a)} phút`;
/* ---------- Khối "Đọc hôm nay", dùng ở trang chính và trang Đọc ---------- */
function weekDots(){const d=dayNo(),wd=(new Date().getDay()+6)%7,s=new Set(RD.days);return `<span class="wkd" role="img" aria-label="Tuần này đã đọc ${[...Array(wd+1)].filter((_,i)=>s.has(d-wd+i)).length} ngày">${['T2','T3','T4','T5','T6','T7','CN'].map((n,i)=>`<i class="${s.has(d-wd+i)?'on':''}${i===wd?' now':''}">${n}</i>`).join('')}</span>`}
function dayNum(){const l=(GS&&GS.items||[]).filter(i=>i.value!=null&&i.learn);if(!l.length)return '';const i=l[dayNo()%l.length];
  return `<button class="dnm" data-num="${i.id}"><small>Con số hôm nay</small><b>${nf(i.value*i.k)} <em>${esc(i.u)}</em></b><span><strong>${esc(i.n)}.</strong> ${esc(i.learn[0])}</span></button>`}
function issueHTML(){const a=dayTale(),b=dayLes(),n=streakOf(RD.days,dayNo());
  return `<div class="tdh"><div><h2>Đọc hôm nay</h2><small class="mut">${n>1?`Bạn đã đọc ${n} ngày liền.`:'Mỗi ngày một câu chuyện và một bài học, chừng 5 phút.'}</small></div>${weekDots()}</div>
  <div class="iss"><button class="ic1" data-rd="${a.id}">${cover(a)}<span class="ict"><small>Câu chuyện · ${esc(a.tag)}</small><b>${esc(a.t)}</b><span>${esc(a.hook)}</span><em>${metaOf(a)}</em></span></button>
  <div class="ic2"><button class="icl" data-rd="${b.id}">${cover(b)}<span class="ict"><small>Bài học ${b.no}/${LESN.length} · ${esc(b.tag)}</small><b>${esc(b.t)}</b><span>${esc(b.hook)}</span><em>${metaOf(b)}</em></span></button>${dayNum()}</div></div>`}
/* ---------- Trang Đọc ---------- */
let RTH='Tất cả',RALL=false;
const taleCard=a=>`<button class="tcd" data-rd="${a.id}">${cover(a)}<small>${esc(a.tag)}</small><b>${esc(a.t)}</b><em>${metaOf(a)}</em></button>`;
function shelf(){const g=x=>/Việt Nam/.test(x.theme)||['flc','vtp'].includes(x.id)?'Việt Nam':/Bong bóng|Đầu cơ/i.test(x.theme)?'Bong bóng':/Tiền tệ|Ngân hàng/i.test(x.theme)||['plaza','asia97','jekyll'].includes(x.id)?'Tiền và ngân hàng':['Đầu tư','Người thật','Doanh nghiệp'].includes(x.theme)?'Người và công ty':'Gian lận, đổ vỡ';
  const th=['Tất cả','Việt Nam','Bong bóng','Tiền và ngân hàng','Người và công ty','Gian lận, đổ vỡ'],l=TALEN.filter(x=>RTH==='Tất cả'||g(x)===RTH).sort((a,b)=>isDone(a.id)-isDone(b.id)),n=RALL?l.length:6;
  return `<div class="chips rth" role="group" aria-label="Chủ đề">${th.map(t=>`<button data-th="${t}" class="${t===RTH?'on':''}" aria-pressed="${t===RTH}">${t}</button>`).join('')}</div><div class="tsh">${l.slice(0,n).map(taleCard).join('')}</div>${l.length>6?`<button class="lnk" data-tall="1">${RALL?'Thu gọn':`Xem cả ${l.length} câu chuyện`}</button>`:''}`}
const path=()=>{const nx=LESN.find(a=>!isDone(a.id));return CHAPTERS.map(([n,d],c)=>{const l=LESN.filter(a=>a.ch===c),k=l.filter(a=>isDone(a.id)).length;return `<section class="chp" style="--c1:${HUES[c][0]};--c2:${HUES[c][1]}"><header><span><b>${n}</b><small>${d}</small></span><i>${k}/${l.length}</i></header><div class="cpb"><i style="width:${k/l.length*100}%"></i></div><ol>${l.map(a=>`<li class="${isDone(a.id)?'ok':a===nx?'nx':''}"><button data-rd="${a.id}"><i>${isDone(a.id)?'✓':a.no}</i><span>${esc(a.t)}</span><small>${a===nx?'Học tiếp':mins(a)+' phút'}</small></button></li>`).join('')}</ol></section>`}).join('')};
const rnews=()=>newsList(null,12);
function drawRead(){if(tab!=='read'||!$('#rdI'))return;put('#rdI',issueHTML());put('#rdP',path());put('#rdS',shelf());put('#rdN',rnews());put('#rdC',`${ART.filter(a=>isDone(a.id)).length}/${ART.length} bài đã đọc`)}
SCREENS.read=()=>{V.innerHTML=`<div class="pghead rph"><h1>Đọc</h1><p>Câu chuyện có thật và bài học ngắn, viết cho người không có nền tài chính. <b id="rdC"></b></p></div><section class="panel tdR" id="rdI"></section><h2>Lộ trình ${LESN.length} bài</h2><div class="chg" id="rdP"></div><h2>Câu chuyện có thật</h2><div id="rdS"></div><section class="panel" style="margin-top:22px"><div class="tdh"><h2>Tin mới, kèm bài để hiểu</h2><button class="lnk" data-rgo="news">Xem mọi tin</button></div><div id="rdN"></div></section>`;drawRead();
  if(!GS)gil('snapshot').then(s=>{if(s.ok)GS=s;drawRead()})};
/* ---------- Trang đọc toàn màn hình ---------- */
let RB=null,RA=null,RPUSH=false,VOI=null;
const vox=()=>window.speechSynthesis&&speechSynthesis.getVoices().find(v=>/^vi/i.test(v.lang));if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{VOI=vox();const b=$('#rdv');if(b)b.hidden=!VOI};
const hush=()=>{if(window.speechSynthesis)speechSynthesis.cancel();const b=$('#rdv');if(b){b.textContent='Nghe';b.setAttribute('aria-pressed','false')}};
function nextOf(a){const l=a.k==='les'?LESN:TALEN,i=l.indexOf(a);return [...l.slice(i+1),...l.slice(0,i)].find(x=>!isDone(x.id))||l[(i+1)%l.length]}
function liveBox(a){const i=a.live&&GS&&GS.items.find(x=>x.id===a.live);if(!i||i.value==null)return '';return `<aside class="rlv"><small>Ngoài đời lúc này</small><b>${esc(i.n)}: ${nf(i.value*i.k)} ${esc(i.u)}</b>${i.learn?`<p>${esc(i.learn[0])}</p>`:''}</aside>`}
function calcBox(a){const c=a.calc;return c?`<div class="rcl"><small>Thử kéo xem</small><label for="rcr">${c.q} <output id="rco"></output></label><input type="range" id="rcr" min="${c.min}" max="${c.max}" step="${c.step||1}" value="${c.v}"><p id="rcv" role="status"></p></div>`:''}
function quizBox(a){const q=a.quiz;return q?`<div class="rqz"><small>Tự kiểm tra</small><b>${esc(q[0])}</b><div>${q[1].map((x,i)=>`<button data-qa="${i}">${esc(x)}</button>`).join('')}</div><p id="rqo" role="status"></p></div>`:''}
function openRead(id){const a=artOf(id);if(!a)return;hush();
  if(!RB){RB=document.createElement('dialog');RB.id='rdb';document.body.appendChild(RB);RB.addEventListener('cancel',e=>{e.preventDefault();closeRead()});RB.addEventListener('scroll',onRead,{passive:true});RB.addEventListener('click',readClick);RB.addEventListener('input',e=>{if(e.target.id==='rcr')runCalc()})}
  RA=a;const nx=nextOf(a),ls=a.ls&&artOf(a.ls),h=HUES[hueOf(a)];RB.setAttribute('aria-label',a.t);RB.className=RD.big?'big':'';RB.style.setProperty('--c1',h[0]);RB.style.setProperty('--c2',h[1]);
  RB.innerHTML=`<div class="rbar"><button data-rx="1">‹ Đóng</button><span></span><button id="rdv" aria-pressed="false" ${VOI||(VOI=vox())?'':'hidden'}>Nghe</button><button data-rz="1" aria-pressed="${!!RD.big}" aria-label="Chữ to">Aa</button><i id="rpg"></i></div>
  <article><header>${cover(a)}<small>${a.k==='les'?`Bài học ${a.no}/${LESN.length} · ${esc(a.tag)}`:esc(a.tag)} · ${mins(a)} phút đọc</small><h1>${esc(a.t)}</h1><p class="rhk">${esc(a.hook)}</p>${a.st&&a.st!=='proven'?`<p class="rst">${badge('mid',esc(SWAN.statusLabel[a.st]))}</p>`:''}</header>
  ${a.parts.map(([t,p])=>`<h2>${esc(t)}</h2><p>${esc(p)}</p>`).join('')}${calcBox(a)}${a.k==='les'?`<div class="rtp"><small>Nhớ một câu</small><p>${esc(a.tip)}</p></div>${liveBox(a)}${quizBox(a)}`:`<div class="rtp"><small>Điều rút ra</small><p>${esc(a.note)}</p></div>${a.extra?`<p class="mut">${esc(a.extra)}</p>`:''}<details class="rsc"><summary>Nguồn</summary><ul>${a.src.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details>`}
  <footer>${ls?`<button class="rnx" data-rd="${ls.id}"><small>Hiểu sâu hơn</small><b>${esc(ls.t)}</b></button>`:''}<button class="rnx" data-rd="${nx.id}"><small>Đọc tiếp</small><b>${esc(nx.t)}</b></button><button class="cbtn" data-rx="1">Xong</button></footer></article>`;
  if(!RB.open){RB.showModal();document.body.style.overflow='hidden';history.pushState({rd:1},'');RPUSH=true}RB.scrollTop=isDone(id)?0:(RD.pos[id]||0);if(a.calc)runCalc();onRead();RB.querySelector('[data-rx]').focus({preventScroll:true})}
function runCalc(){const c=RA.calc,v=+$('#rcr').value;$('#rco').textContent=v.toLocaleString('vi-VN')+' '+c.u;$('#rcv').innerHTML=c.f(v)}
function markRead(){if(!RA||isDone(RA.id))return;const d=dayNo();RD.done[RA.id]=d;delete RD.pos[RA.id];if(!RD.days.includes(d))RD.days=[...RD.days,d].slice(-400);rdSave()}
let posT;function onRead(){if(!RA)return;const m=RB.scrollHeight-RB.clientHeight,p=m>0?RB.scrollTop/m:1;$('#rpg').style.width=p*100+'%';if(p>.88)markRead();else if(!isDone(RA.id)){RD.pos[RA.id]=Math.round(RB.scrollTop);clearTimeout(posT);posT=setTimeout(rdSave,400)}}
function shutRead(){hush();rdSave();if(RB&&RB.open)RB.close();RA=null;document.body.style.overflow='';drawRead();if(tab==='home')drawToday()}
function closeRead(){if(RPUSH)history.back();else shutRead()}
addEventListener('popstate',()=>{if(RPUSH){RPUSH=false;shutRead()}});
function readClick(e){const t=e.target;if(t.closest('[data-rx]'))return closeRead();if(t.closest('[data-rz]')){RD.big=RD.big?0:1;RB.className=RD.big?'big':'';t.closest('[data-rz]').setAttribute('aria-pressed',!!RD.big);rdSave();return}
  const q=t.closest('[data-qa]');if(q){const z=RA.quiz,ok=+q.dataset.qa===z[2];RB.querySelectorAll('[data-qa]').forEach((b,i)=>{b.disabled=true;b.classList.toggle('ok',i===z[2]);b.classList.toggle('no',b===q&&!ok)});$('#rqo').textContent=(ok?'Đúng rồi. ':`Chưa đúng. Đáp án là: ${z[1][z[2]]}. `)+z[3];markRead();return}
  if(t.closest('#rdv')){const b=$('#rdv');if(speechSynthesis.speaking)return hush();[RA.t,RA.hook,...RA.parts.flat(),RA.tip||RA.note].forEach((x,i,l)=>x.match(/[^.!?]+[.!?]*/g).forEach((s,j,m)=>{const u=new SpeechSynthesisUtterance(s);u.lang='vi-VN';u.voice=VOI;if(i===l.length-1&&j===m.length-1)u.onend=()=>hush();speechSynthesis.speak(u)}));b.textContent='Dừng';b.setAttribute('aria-pressed','true')}}
document.addEventListener('click',e=>{const t=e.target,r=t.closest('[data-rd]'),g=t.closest('[data-rgo]'),n=t.closest('[data-num]'),h=t.closest('[data-th]');
  if(r)openRead(r.dataset.rd);else if(g)go(g.dataset.rgo);else if(n)gDetail(n.dataset.num);else if(h){RTH=h.dataset.th;RALL=false;drawRead()}else if(t.closest('[data-tall]')){RALL=!RALL;drawRead()}});
