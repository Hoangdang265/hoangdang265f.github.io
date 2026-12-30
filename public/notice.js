/* Trung tâm thông báo: biến động hiếm và lan rộng, giải thích vì sao, việc nên làm tiếp theo */
let NTC=null,NTOPEN=null,NTPERS=null;
const NLV=n=>n.level>=3?['high','Khẩn']:['mid','Quan trọng'],GN={vn:'cổ phiếu Việt Nam',us:'cổ phiếu Mỹ',asia:'cổ phiếu Hàn, Nhật',coin:'tiền mã hóa',fx:'ngoại tệ, vàng'};
const ntOpen=()=>NTC?NTC.list.filter(n=>n.status==='open'):[];
async function loadNotices(){const r=await gil('notices');if(!r.ok)return;const seen=new Set((NTC?NTC.list:[]).filter(n=>!n.read).map(n=>n.key+n.level)),first=!NTC;NTC=r;
  document.querySelectorAll('[data-t=home]').forEach(b=>{let i=b.querySelector('.nb');if(r.unread){if(!i){i=document.createElement('span');i.className='nb';b.appendChild(i)}i.textContent=r.unread;i.setAttribute('aria-label',r.unread+' thông báo chưa đọc')}else if(i)i.remove()});drawToday();
  const fresh=ntOpen().filter(n=>!n.read&&!seen.has(n.key+n.level));if(fresh.length&&!first)popup(fresh[0]);if(tab==='notice'&&(first||fresh.length))SCREENS.notice()}
function popup(n){let t=$('#ntoast');if(!t){t=document.createElement('div');t.id='ntoast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.innerHTML=`${badge(...NLV(n))}<b>${esc(n.n)}</b><button class="cbtn" data-nk="${esc(n.key)}">Xem và xử lý</button><button class="lnk" data-nx="1">Để sau</button>`;t.hidden=false;
  try{if('Notification'in window&&Notification.permission==='granted'){const m=new Notification(n.n,{body:n.facts[0],tag:n.key});m.onclick=()=>{window.focus();openNotice(n.key)}}}catch{}}
function openNotice(k){NTOPEN=k;const t=$('#ntoast');if(t)t.hidden=true;go('notice')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nk]');if(b)openNotice(b.dataset.nk);if(e.target.closest('[data-nx]'))$('#ntoast').hidden=true});
const nsteps=(n,l,live)=>`<ol class="nst">${l.map(s=>{const on=live&&n.done.includes(s.id);return `<li class="${on?'on':''}">${live?`<label><input type="checkbox" data-nd="${s.id}" ${on?'checked':''}><span>${esc(s.t)}</span></label>`:`<span>${esc(s.t)}</span>`}<small>${esc(s.why)}${s.tab?` <button class="lnk" data-go="${s.tab}">${s.tab==='frag'?'Mở Black Swan Monitor':'Mở Danh mục'}</button>`:''}</small></li>`}).join('')}</ol>`;
const NW={worse:['high','Đang xấu thêm'],better:['low','Đang dịu đi'],flat:['info','Gần như đứng yên'],na:['na','Chưa có số']};
function nwatch(l){return `<div class="nwt">${l.map(w=>`<div><span>${esc(w.n)}</span><span class="num">${w.v==null?'–':nf(w.v)+' '+esc(w.u||'')}<small>${w.c==null?'':(w.c>=0?'+':'−')+(w.mode==='log'?Math.abs(w.c*100).toFixed(1)+'%':nf(Math.abs(w.c),2))+' / 7 ngày'}</small></span>${badge(...NW[w.state||'na'])}</div>`).join('')}</div>`}
function nmine(n){if(!NTPERS)return '<span class="mut">Đang xem danh mục của bạn…</span>';if(!NTPERS.tot)return 'Bạn chưa nhập danh mục có số lượng, nên app chưa tính được phần này. Các bước bên dưới vẫn dùng được.';
  const w=n.g.reduce((s,g)=>s+(NTPERS.by[g]||0),0),o=[`Khoảng <b>${p0(w)}</b> danh mục của bạn nằm ở nhóm chịu ảnh hưởng trực tiếp (${n.g.map(g=>GN[g]).join(', ')}).`];
  if(NTPERS.max.w>MAXW&&n.g.includes(NTPERS.max.g))o.push(`Riêng ${esc(NTPERS.max.n)} chiếm ${p0(NTPERS.max.w)}: đây là chỗ dễ tổn thương nhất.`);
  if(FI.debt>0)o.push(`Bạn đã khai đang vay ${vnd(FI.debt)} để đầu tư: hãy làm bước kiểm tra khoản vay trước tiên.`);return o.join(' ')}
function nbody(n,live){return `${live?`<h4>Chuyện gì đang xảy ra?</h4><ul class="why">${n.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>${n.src.length?`<ul class="nsr">${n.src.map(s=>`<li>${s.u?`<a href="${safeUrl(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`:esc(s.t)} <span class="mut">${esc(s.s)}</span></li>`).join('')}</ul>`:''}`:''}
  <h4>Vì sao chuyện này lan rộng?</h4><ol class="nwy">${n.why.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${n.chain?`<button class="lnk" style="padding:0" data-ch="${n.chain[0]}" data-d="${n.chain[1]}">Xem suy luận từng bước, có kiểm bằng số liệu</button>`:''}
  <h4>Có thể ảnh hưởng tới đâu?</h4><div class="nar">${n.areas.map(a=>`<div><b>${a.n}</b><span>${esc(a.t)}</span></div>`).join('')}</div>
  ${live?`<h4>Liên quan tới bạn</h4><p class="nme">${nmine(n)}</p>`:''}
  <h4>Hướng xử lý: hôm nay</h4>${nsteps(n,n.now,live)}<h4>Trong tuần này</h4>${nsteps(n,n.week,live)}
  ${live?`<h4>Theo dõi gì để biết tình hình xấu thêm hay dịu đi?</h4>${nwatch(n.watch)}`:''}`}
function ncard(n){const op=NTOPEN===n.key,dn=[...n.now,...n.week].filter(s=>n.done.includes(s.id)).length,all=n.now.length+n.week.length;return `<section class="panel ntc ${n.level>=3?'hi':''} ${n.status==='eased'?'old':''}" data-k="${esc(n.key)}"><button class="nth" aria-expanded="${op}"><span>${badge(...NLV(n))}${n.read||n.status!=='open'?'':'<i class="dot" title="Chưa đọc"></i>'}</span><b>${esc(n.n)}</b><small>${n.status==='eased'?'Đã dịu · ':''}Từ ${new Date(n.at).toLocaleDateString('vi-VN')} · đã làm ${dn}/${all} việc</small><span class="ar" aria-hidden="true">${op?'▾':'▸'}</span></button>${op?`<div class="nbd">${nbody(n,true)}</div>`:`<p class="mut" style="margin:6px 0 0">${esc(n.facts[0])}</p>`}</section>`}
async function nperson(){if(NTPERS)return;let r={tot:0,by:{},max:{w:0}};try{if(PORT.some(p=>p.qty>0)){const P=await calcPortfolio();r.tot=P.tot;P.rows.filter(x=>x.hold).forEach(x=>{const g=GN[x.a.g]?x.a.g:/\.(KS|T)$/.test(x.a.sym||'')?'asia':'us';r.by[g]=(r.by[g]||0)+x.w;if(x.w>r.max.w)r.max={w:x.w,n:x.a.name,g}})}}catch{}NTPERS=r;if(tab==='notice')SCREENS.notice()}
SCREENS.notice=()=>{
  if(!NTC){V.innerHTML='<div class="pghead"><h1>Trung tâm thông báo</h1></div><div class="panel empty">Đang kiểm tra số liệu…</div>';loadNotices();return}
  const l=ntOpen().sort((a,b)=>b.level-a.level||b.at-a.at),old=NTC.list.filter(n=>n.status!=='open'),perm='Notification'in window?Notification.permission:'none';
  if(NTOPEN===''||(NTOPEN===null&&l.length))NTOPEN=l.length?l[0].key:null;
  V.innerHTML=`<div class="pghead"><h1>Trung tâm thông báo</h1><p>Chỉ báo khi có biến động hiếm gặp và có thể lan rộng tới tài chính, kinh tế, đời sống, đầu tư. Mỗi thông báo kèm lý do và việc nên làm tiếp theo.</p></div>
  <div class="panel nsm"><div><b>${l.length?`${l.length} biến động lớn đang diễn ra`:NTC.at?'Hiện không có biến động lớn nào':'Đang tải số liệu lần đầu'}</b><br><span class="mut">${l.length?'Làm phần "hôm nay" của thông báo khẩn trước.':NTC.at?'Bạn không cần làm gì thêm. App tự kiểm tra lại mỗi 15 phút khi đang chạy.':'Khoảng 15 giây nữa sẽ có kết quả.'}</span></div>
   <span class="bar" style="margin:0">${NTC.unread?'<button class="cbtn" id="nall">Đánh dấu đã đọc</button>':''}${perm==='default'?'<button class="cbtn" id="nprm">Bật báo trên máy tính</button>':perm==='granted'?'<span class="mut">Đã bật báo trên máy tính</span>':perm==='denied'?'<span class="mut">Trình duyệt đang chặn báo trên máy tính</span>':''}</span></div>
  ${l.map(ncard).join('')}
  ${old.length?`<details class="more" ${old.some(n=>n.key===NTOPEN)?'open':''}><summary>Biến động đã dịu (${old.length})</summary>${old.map(ncard).join('')}</details>`:''}
  <h2>Sổ tay xử lý</h2><p class="mut rd" style="margin-top:0">Đọc trước khi có chuyện thì dễ bình tĩnh hơn. Chọn một tình huống:</p><div class="panel nbk">${NTC.book.map(b=>`<details><summary>${esc(b.n)}</summary><div class="nbd">${nbody({...b,done:[]},false)}</div></details>`).join('')}</div>
  <details class="more"><summary>App chọn thông báo thế nào?</summary><div class="panel rd"><ul style="margin:0"><li><b>Quan trọng:</b> mức đổi trong 1 hoặc 4 tuần thuộc 1% mạnh nhất từng có, hoặc vượt xa một ngưỡng đặt trước.</li><li><b>Khẩn:</b> thuộc 0.3% mạnh nhất, vượt ngưỡng rất xa, hoặc Fed đổi lãi suất từ 0.5 điểm % một lần.</li><li><b>Tin tức</b> (chiến sự, thuế quan, vỡ nợ, thiên tai, chính sách dân sinh): cần từ 5 tin ở 3 nguồn trong 48 giờ. Tin tức chỉ lên mức khẩn khi số liệu cũng biến động.</li></ul>
   <p>Thử trên giá từ giữa 2019 đến nay, phần số liệu báo khoảng ${NRATE} lần mỗi năm, gồm tháng 3/2020, đợt 2022, tháng 8/2024 và tháng 4/2025. Phần tin tức chưa thử được vì không có kho tin cũ.</p>
   <p style="margin-bottom:0">Thông báo cho biết chuyện lớn <b>đã</b> xảy ra, không đoán trước. App có thể bỏ sót, và chỉ kiểm tra khi máy chủ của app đang chạy. Hướng xử lý là việc kiểm tra và chuẩn bị, không phải lời khuyên mua hay bán.</p></div></details>${DISC}`;
  const cur=NTC.list.find(n=>n.key===NTOPEN);if(cur&&!cur.read){cur.read=1;NTC.unread=NTC.list.filter(n=>!n.read&&n.status==='open').length;gil('notice-read',{key:cur.key}).then(loadNotices)}
  nperson();
  V.querySelectorAll('.nth').forEach(b=>b.onclick=()=>{const k=b.closest('.ntc').dataset.k;NTOPEN=NTOPEN===k?undefined:k;SCREENS.notice()});
  V.querySelectorAll('[data-nd]').forEach(c=>c.onchange=async()=>{const k=c.closest('.ntc').dataset.k,n=NTC.list.find(x=>x.key===k),id=c.dataset.nd,r=await gil('notice-done',{key:k,id,on:c.checked});if(r.ok)n.done=c.checked?[...n.done,id]:n.done.filter(x=>x!==id);const y=scrollY;SCREENS.notice();scrollTo(0,y)});
  V.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));V.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{CH.id=b.dataset.ch;CH.dir=+b.dataset.d;go('chain');scrollTo(0,0)});
  if($('#nall'))$('#nall').onclick=async()=>{await gil('notice-read',{key:'*'});await loadNotices();SCREENS.notice()};
  if($('#nprm'))$('#nprm').onclick=async()=>{try{await Notification.requestPermission()}catch{}SCREENS.notice()};
  if(!NTC.at)setTimeout(async()=>{if(tab!=='notice')return;await loadNotices();if(tab==='notice')SCREENS.notice()},8000);
};
const NRATE=12;
