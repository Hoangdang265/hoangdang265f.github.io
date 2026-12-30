/* Trang Hôm nay: gom mọi điều cần biết vào một chỗ. Trang Tra cứu: lối vào các màn chi tiết */
let HP=null,FG=null,FGK='',FGAT=0,GSAT=0,ATT=[],ATALL=false,MKV='tile';try{MKV=localStorage.fs_mkv==='chart'?'chart':'tile'}catch{}
/* Xếp hạng điều cần để ý. Hàm thuần: nhận dữ liệu, trả danh sách theo mức quan trọng, gộp trùng, không khuyên mua bán.
   n: thông báo đang mở, shocks: cú sốc, stress: tên chỉ số căng, port: kết quả calcPortfolio, frag: kết quả Black Swan, sig: tín hiệu Agent, al: cảnh báo vĩ mô */
function attention({n=[],shocks=[],stress=[],port=null,frag=null,sig=[],al=[],now=Date.now()}){
  const o=[],add=(s,lv,t,why,to)=>o.push({s,lv,t,why,to}),hold=port?port.rows.filter(r=>r.hold):[],own=new Set(hold.map(r=>r.a.id)),used=new Set(),ch=new Set();
  n.forEach(x=>{add(x.level>=3?100:80,x.level>=3?'high':'mid',x.n,x.now&&x.now[0]?'Việc nên làm trước: '+x.now[0].t:x.facts[0],{nk:x.key});if(x.chain)ch.add(x.chain[0])});
  if(frag&&frag.lev&&frag.lev.ratio){const c=frag.scen.find(s=>s.wipe)||frag.scen.find(s=>s.call);if(c)add(90,'high',c.wipe?'Khoản vay đầu tư có thể làm mất hết vốn':'Khoản vay đầu tư có thể bị gọi ký quỹ',`Xảy ra nếu gặp lại kịch bản: ${c.n}.`,{tab:'frag'})}
  hold.forEach(r=>{const d=r.chg;if(d!=null&&Math.abs(d)>=(r.a.g==='coin'?.08:.05)){used.add(r.a.id);add(60+Math.min(9,r.w*10),'mid',`${r.a.name} ${d>0?'tăng':'giảm'} ${(Math.abs(d)*100).toFixed(1)}% trong phiên`,`Bạn đang giữ mã này, chiếm ${(r.w*100).toFixed(0)}% danh mục. Tìm tin liên quan trước khi quyết định điều gì.`,{id:r.a.id})}});
  if(port&&port.maxw>MAXW){const r=port.rows.find(x=>x.w===port.maxw);add(58,'mid',`${r.a.name} chiếm ${(port.maxw*100).toFixed(0)}% danh mục`,`Riêng mã này giảm một nửa thì cả danh mục giảm khoảng ${(port.maxw*50).toFixed(0)}%.`,{tab:'port'})}
  const c=port&&port.grp['Tiền mã hóa']||0;if(c>.2)add(56,'mid',`Tiền mã hóa chiếm ${(c*100).toFixed(0)}% danh mục`,'Đây thường là nhóm biến động mạnh nhất.',{tab:'port'});
  shocks.filter(x=>x.active&&x.active.on&&!ch.has(x.id)).forEach(x=>add(50,'mid',`${x.n}: ${x.active.dir>0?'tăng':'giảm'} mạnh hơn thường lệ trong 4 tuần`,'Xem có thể kéo theo điều gì, từng bước một.',{ch:x.id,d:x.active.dir}));
  if(stress.length>=3)add(45,'mid',`${stress.length} chỉ số kinh tế cùng căng một lúc`,stress.slice(0,3).join(', ')+(stress.length>3?'…':'')+'. Nhiều chỉ số cùng căng đáng để ý hơn một chỉ số đơn lẻ.',{tab:'macro'});
  al.filter(a=>a.sev>=3&&now-a.at<14*864e5).slice(0,2).forEach(a=>add(42,'mid',a.title,a.detail||'',{tab:'macro'}));
  sig.filter(a=>a.sev>=2&&!used.has(a.id)).forEach(a=>{if(o.filter(x=>x.sig).length>=3||used.has(a.id))return;used.add(a.id);const me=own.has(a.id);
    add(me?55:20+a.sev,me||a.sev>=3?'mid':'info',a.t.replace(/\.$/,'').replace(/: (rủi ro|biến động)[^]*/,''),(me?'Bạn đang giữ mã này. ':'')+(/RSI/.test(a.t)?'Giá đi quá nhanh thường dễ dao động mạnh, theo cả hai chiều.':/trung bình 50/.test(a.t)?'Xu hướng ngắn hạn vừa đổi. Đây là một tín hiệu đơn lẻ, chưa nói gì về dài hạn.':'Mức đổi lớn hơn ngày thường.'),{id:a.id});o.at(-1).sig=1});
  return o.sort((a,b)=>b.s-a.s)}
const put=(id,h)=>{const e=$(id);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
function tdHead(){const hi=ATT.filter(x=>x.lv==='high').length,md=ATT.filter(x=>x.lv==='mid').length,wait=!NTC||!GS,s=id=>{const a=A.find(x=>x.id===id),v=SUM[id];return v&&v.ok?`<button class="kx" data-as="${id}">${a.name} <b>${fmt(v.price,a)}</b> <span class="${cls(v.chg)}">${pct(v.chg)}</span></button>`:''};
  return `<h1>${wait?'Đang xem tình hình hôm nay…':hi?`${hi} việc cần xem ngay`:md?`Không có gì gấp, ${md} điều nên biết`:'Hôm nay yên ổn'}</h1><div class="kxs">${['VNI','SPX','USDVND','GOLD','BTC'].map(s).join('')}</div>`}
function tdAtt(){const l=ATALL?ATT:ATT.slice(0,5);return `<h2>Cần để ý</h2>${l.length?`<div class="atl">${l.map((x,i)=>`<button class="at ${x.lv}" data-at="${i}">${badge(x.lv,{high:'Xem ngay',mid:'Nên biết',info:'Tham khảo'}[x.lv])}<span><b>${esc(x.t)}</b><small>${esc(x.why)}</small></span><span class="ar" aria-hidden="true">›</span></button>`).join('')}</div>${ATT.length>5?`<button class="lnk" data-all="1">${ATALL?'Thu gọn':`Xem thêm ${ATT.length-5} điều`}</button>`:''}`:`<p class="mut" style="margin:0">${NTC&&GS?'Không có gì bất thường. App tự kiểm tra lại mỗi 15 phút khi đang chạy.':'Đang kiểm tra số liệu…'}</p>`}`}
function tdPort(){const top=`<div class="tdh"><h2>Danh mục của bạn</h2><button class="lnk" data-go="port">${PORT.length?'Sửa, xem kỹ':''}</button></div>`;
  if(!PORT.some(p=>p.qty>0))return top+`<p class="mut" style="margin:0 0 12px">Nhập số lượng và giá mua để app tính lãi lỗ, và báo khi có điều ảnh hưởng tới đúng mã bạn giữ. Dữ liệu chỉ lưu trên máy bạn.</p><button class="cbtn" data-go="port">Nhập danh mục</button>`;
  if(!HP)return top+'<p class="mut" style="margin:0">Đang tính…</p>';
  const r=HP.rows.filter(x=>x.hold).sort((a,b)=>b.w-a.w),pl=HP.kCost?HP.kVal/HP.kCost-1:null,w=FG&&FG.scen.reduce((a,b)=>b.pct<a.pct?b:a);
  return top+`<div class="tdv"><b>${vnd(HP.tot)}</b><span>${HP.day==null?'':`Phiên này <span class="${cls(HP.day)}">${pct(HP.day)}</span>`}${pl==null?'':` · So với giá mua <span class="${cls(pl)}">${pct(pl)}</span>`}</span></div>
  <div class="abar">${r.map((x,i)=>`<i style="width:${(x.w*100).toFixed(1)}%;background:${PCOL[i]||'#7d8aa8'}"></i>`).join('')}</div>
  <div class="hds">${r.slice(0,8).map((x,i)=>`<button data-as="${x.a.id}"><span><i style="background:${PCOL[i]||'#7d8aa8'}"></i><b>${esc(x.a.name)}</b><small>${(x.w*100).toFixed(0)}% danh mục${x.v&&x.v.tag?' · '+esc(x.v.tag):''}</small></span><span class="num">${x.price==null?'–':money(x.price,x.a.cur)}<small>${x.chg==null?'':`<span class="${cls(x.chg)}">${pct(x.chg)}</span>`}</small></span></button>`).join('')}</div>${r.length>8?`<button class="lnk" data-go="port">Xem thêm ${r.length-8} mã</button>`:''}
  ${w?`<button class="tdf" data-go="frag"><span>Nếu gặp cú sốc nặng nhất trong bảng thử</span><b>Mất khoảng ${vnd(-w.loss)} (${p0(-w.pct)})</b></button>`:''}`}
function tdEco(){const top=`<div class="tdh"><h2>Nền kinh tế</h2><button class="lnk" data-go="macro">Xem mọi chỉ số</button></div>`;if(!GS)return top+'<p class="mut" style="margin:0">Đang tải số liệu…</p>';
  const c=k=>GS.items.filter(i=>i.state===k),l=[...c('stress'),...c('watch')].slice(0,5);
  return top+`${AG&&AG.updated?`<p style="margin:0 0 10px">${esc(AG.narrative[0])}</p>`:''}<p class="gsum"><span><b>${c('stress').length}</b>căng</span><span><b>${c('watch').length}</b>chú ý</span><span><b>${c('ok').length}</b>bình thường</span></p><div class="ecl">${l.map(gRow).join('')}</div>${l.length?'<p class="mut" style="font-size:12.5px;margin:8px 0 0">Bấm vào một dòng để xem nó là gì và nói lên điều gì.</p>':''}`}
const mkTile=(a,g)=>{const s=SUM[a.id]||{},x=AN[a.id],own=PORT.some(p=>p.id===a.id&&p.qty>0),sub=[own?'Đang giữ':'',g==='vn'?secOf(a):'',x?x.tag:''].filter(Boolean).join(' · ');return `<div class="mt" data-id="${a.id}"><button data-as="${a.id}"><span class="mtn">${esc(a.name)}</span><span class="mtp">${s.ok?fmt(s.price,a):'–'}</span><span class="mtc ${s.ok?cls(s.chg):''}">${s.ok?pct(s.chg):''}</span>${spark(s.spark,s.spark&&s.spark.at(-1)>=s.spark[0])}<small>${esc(sub)||'&nbsp;'}</small></button><button class="mtx" data-rm="${a.id}" aria-label="Bỏ ${esc(a.name)} khỏi danh sách" title="Bỏ khỏi danh sách">✕</button></div>`};
/* Tóm tắt nhóm: mấy mã tăng, mấy mã giảm, mã đổi nhiều nhất */
function mkSum(l){const v=l.map(a=>[a,SUM[a.id]]).filter(x=>x[1]&&x[1].ok&&x[1].chg!=null);if(!v.length)return '';const u=v.filter(x=>x[1].chg>0).length,d=v.filter(x=>x[1].chg<0).length,o=[u?u+' tăng':'',d?d+' giảm':'',v.length-u-d?(v.length-u-d)+' đứng giá':''].filter(Boolean).join(', ');if(v.length<3)return o;const m=v.reduce((a,b)=>Math.abs(b[1].chg)>Math.abs(a[1].chg)?b:a);return `${o} · đổi nhiều nhất: ${esc(m[0].name)} <span class="${cls(m[1].chg)}">${pct(m[1].chg)}</span>`}
let MKOFF=[];try{MKOFF=JSON.parse(localStorage.fs_mkoff||'[]')}catch{}
function tdTiles(){return mkGroups(WL).map(([k,l])=>`<section class="mg${l.length<3?' s':''}" data-g="${k}"><h3><button data-mg="${k}" aria-expanded="${!MKOFF.includes(k)}"><i></i><b>${MKG[k]}</b><small>${mkSum(l)}</small><span class="ar" aria-hidden="true">›</span></button></h3>${MKOFF.includes(k)?'':`<div class="mts">${l.map(a=>mkTile(a,k)).join('')}</div>`}</section>`).join('')||'<p class="mut">Danh sách trống. Hãy thêm mã ở ô phía trên.</p>'}
function homeHTML(){return `<section id="tdH" class="tdH" aria-label="Tóm tắt"></section><section class="panel tdR" id="tdR" aria-label="Đọc hôm nay"></section><section class="panel tdW" id="tdW"></section><div class="td"><div class="tdc">
  <section class="panel tdA" id="tdA"></section>
  <section class="panel tdM toolbar2"><div class="tdh"><h2>Thị trường tôi theo dõi</h2><div class="seg" id="mkv"><button data-v="tile">Gọn</button><button data-v="chart">Biểu đồ lớn</button></div></div>
   <div class="bar" style="margin:0 0 12px"><span class="sugw"><input id="addin" aria-label="Thêm mã" placeholder="Thêm mã hoặc tên: FPT, Vinamilk, TSLA…" autocomplete="off"><div class="sug" id="sug" hidden></div></span><button id="addbtn" class="pri">Thêm</button><div class="seg" id="rseg"></div><span id="addmsg" class="mut" role="status"></span></div>
   <div id="mkt" class="mgs"></div><div class="pgrid" id="pgrid"></div><p class="mut" id="mkn" style="font-size:12.5px;margin:10px 0 0">Đường nhỏ là giá 1 tháng qua. Bấm vào mã để xem biểu đồ lớn, xu hướng và rủi ro.</p></section></div>
  <div class="tdc"><section class="panel tdP" id="tdP"></section><section class="panel tdE" id="tdE"></section></div>
  <section class="panel tdN"><div class="tdh"><h2>Tin đáng đọc</h2><button class="lnk" data-go="news">Xem mọi tin</button></div><div id="tdN"></div></section></div>${DISC}`}
/* Vẽ lại phần nào đổi thì phần đó đổi, để không mất chỗ đang đọc */
const TLAST={};
function drawMarket(){if(!$('#mkt'))return;const c=MKV==='chart';$('#mkt').hidden=c;$('#mkn').hidden=c;$('#rseg').hidden=!c;$('#pgrid').hidden=!c;[...$('#mkv').children].forEach(b=>b.classList.toggle('on',b.dataset.v===MKV));
  if(c){syncHome();return}destroyHome();put('#mkt',tdTiles());document.querySelectorAll('.mt').forEach(e=>{const id=e.dataset.id,p=SUM[id]&&SUM[id].price,o=TLAST[id];if(o!=null&&p!==o)e.classList.add(p>o?'fl-up':'fl-dn');TLAST[id]=p})}
function drawToday(){if(tab!=='home'||!$('#tdA'))return;
  const it=GS&&GS.items||[];ATT=attention({n:ntOpen(),shocks:GS&&GS.shocks||[],stress:it.filter(i=>i.state==='stress').map(i=>i.n),port:HP,frag:FG,sig:AG&&AG.alerts||[],al:GS&&GS.alerts||[]});
  put('#tdH',tdHead());put('#tdR',issueHTML());drawPlan();put('#tdA',tdAtt());put('#tdP',tdPort());put('#tdE',tdEco());put('#tdN',newsList(null,6))}
async function loadToday(force){drawToday();loadPlan(force);
  if(force||Date.now()-GSAT>3e5){GSAT=Date.now();gil('snapshot').then(s=>{if(s.ok&&s.items.some(i=>i.value!=null))GS=s;else GSAT=Date.now()-28e4;drawToday()})}
  if(!PORT.some(p=>p.qty>0)){HP=FG=null;drawToday();return}
  try{const P=await calcPortfolio();let d=0,v=0;P.rows.forEach(r=>{const s=SUM[r.a.id];r.chg=s&&s.ok?s.chg:null;if(r.hold&&r.chg!=null){d+=r.val-r.val/(1+r.chg);v+=r.val/(1+r.chg)}});P.day=v?d/v:null;HP=P}catch{}drawToday();
  const k=JSON.stringify([PORT,FI]);if(HP&&(k!==FGK||Date.now()-FGAT>6e5)){if(k!==FGK)FG=null;FGK=k;FGAT=Date.now();const r=await fragCall(HP);if(k===FGK){if(r.ok)FG=r;else FGAT=Date.now()-54e4}drawToday()}}
function refreshHome(){if($('#mkt')){drawMarket();loadToday()}if(!$('#modal').hidden){$('#head').innerHTML=headHTML();$('#mclose').onclick=closeModal;drawChart()}}
const segR=()=>Object.entries(RANGES).map(([k,v])=>`<button data-r="${k}" class="${k===curRange?'on':''}">${v}</button>`).join('');
function setRange(r){curRange=r;document.querySelectorAll('#rseg button,#mrseg button').forEach(b=>b.classList.toggle('on',b.dataset.r===r));if($('#mkt')&&MKV==='chart')syncHome()}
function bindHome(){let sugT;const sug=$('#sug');$('#rseg').innerHTML=segR();
  $('#addin').oninput=()=>{clearTimeout(sugT);sugT=setTimeout(showSug,180)};$('#addin').onkeydown=e=>{if(e.key==='Enter'){sug.hidden=true;addSymbol(e.target.value)}};$('#addbtn').onclick=()=>addSymbol($('#addin').value);
  sug.onclick=e=>{const d=e.target.closest('div[data-i]');if(!d)return;const it=SUGS[+d.dataset.i];sug.hidden=true;addSymbol(it.id,it.vn?{vn:it.vn,label:it.label}:null)};
  $('#mkv').onclick=e=>{const v=e.target.dataset.v;if(!v)return;MKV=v;try{localStorage.fs_mkv=v}catch{}drawMarket()};$('#rseg').onclick=e=>{if(e.target.dataset.r)setRange(e.target.dataset.r)};
  const rm=id=>{WL=WL.filter(x=>x!==id);saveWL();drawMarket()};$('#mkt').onclick=e=>{const b=e.target.closest('[data-rm]'),g=e.target.closest('[data-mg]');if(b)rm(b.dataset.rm);else if(g){const k=g.dataset.mg;MKOFF=MKOFF.includes(k)?MKOFF.filter(x=>x!==k):[...MKOFF,k];try{localStorage.fs_mkoff=JSON.stringify(MKOFF)}catch{}drawMarket();$(`[data-mg=${k}]`).focus()}};
  $('#pgrid').onclick=e=>{const el=e.target.closest('.pn');if(!el)return;if(e.target.dataset.rm)rm(el.dataset.id);else if(e.target.closest('[data-open],.pc'))openAsset(el.dataset.id)};
  V.querySelector('.td').onclick=e=>{const t=e.target,a=t.closest('[data-at]'),g=t.closest('[data-go]'),i=t.closest('.gr');
    if(a){const x=ATT[+a.dataset.at].to;if(x.nk!=null)openNotice(x.nk);else if(x.id)A.some(q=>q.id===x.id)?openAsset(x.id):go('agent');else if(x.ch){CH.id=x.ch;CH.dir=x.d;go('chain')}else go(x.tab)}
    else if(g)go(g.dataset.go);else if(i)gDetail(i.dataset.i);else if(t.closest('[data-all]')){ATALL=!ATALL;drawToday()}};
  $('#tdW').onclick=e=>{const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)};
  drawMarket();loadToday()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-as]');if(b)openAsset(b.dataset.as)});
/* Hộp biểu đồ dùng chung, mở được từ mọi màn */
$('#mrseg').innerHTML=segR();$('#mrseg').onclick=e=>{const r=e.target.dataset.r;if(r){setRange(r);drawChart()}};$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
$('#tseg').onclick=e=>{const t=e.target.dataset.t;if(!t)return;curType=t;[...$('#tseg').children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));drawChart()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#gm').hidden&&$('#gx'))$('#gx').click()});
SCREENS.lib=()=>{const TB=window.FSCLOUD?TABS.filter(t=>t[0]!=="zalo"):TABS,g=[...new Set(TABS.map(t=>t[2]))].filter(x=>x!=='Chính');
  V.innerHTML=`<div class="pghead"><h1>Tra cứu</h1><p>Phần chi tiết, chỉ mở khi muốn hiểu sâu hơn. Những gì quan trọng đã có ở trang Hôm nay.</p></div>${g.map(n=>`<h2>${n}</h2><div class="lbg">${TB.filter(t=>t[2]===n).map(t=>`<button class="lbk t-${t[0]}" data-l="${t[0]}"><span class="ic">${ICO[t[0]]}</span><span><b>${t[3]}</b><small>${t[1]}</small></span></button>`).join('')}${n==='Cài đặt'?`<button class="lbk t-lib" id="phn"><span class="ic">${ICO.phone}</span><span><b>Mở app trên điện thoại</b><small>Ghép điện thoại bằng mã một lần</small></span></button><div class="lbk" id="fxs"></div>`:''}</div>`).join('')}`;
  $('#fxs').append(fxBtn());if(window.FSCLOUD){$('#phn b').textContent='Đăng xuất';$('#phn small').textContent='Quên khóa trên thiết bị này. Danh mục đã nhập vẫn ở lại máy.';$('#phn').onclick=FSCLOUD.logout}else if(/^(localhost|127\.)/.test(location.hostname))$('#phn').onclick=phoneBox;else $('#phn').remove();V.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>go(b.dataset.l))};
